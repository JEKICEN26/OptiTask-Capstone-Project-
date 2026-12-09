import { Prisma, type StatusCode } from "@prisma/client";
import { prisma } from "./prisma";
import { listQuerySchema, type ListQuery } from "./validators";
import { readScope } from "./scope";
import type { CurrentUser } from "./session";
import { isOverdue } from "./status";

export function parseListParams(url: URL) {
  const sp = url.searchParams;
  const status = sp.getAll("status");
  return listQuerySchema.safeParse({
    page: sp.get("page") ?? undefined,
    pageSize: sp.get("pageSize") ?? undefined,
    q: sp.get("q") ?? undefined,
    division_id: sp.get("division_id") ?? undefined,
    pic_id: sp.get("pic_id") ?? undefined,
    type_id: sp.get("type_id") ?? undefined,
    status: status.length ? status : undefined,
    deadline_from: sp.get("deadline_from") ?? undefined,
    deadline_to: sp.get("deadline_to") ?? undefined,
    include_inactive: sp.get("include_inactive") ?? undefined,
    sort: sp.get("sort") ?? undefined,
  });
}

function buildWhere(user: CurrentUser, q: ListQuery): Prisma.AssignmentWhereInput {
  const and: Prisma.AssignmentWhereInput[] = [readScope(user)];
  if (!q.include_inactive || user.role !== "ADMIN") and.push({ is_active: true });
  if (q.q) {
    and.push({
      OR: [
        { assignment_code: { contains: q.q } },
        { title: { contains: q.q } },
        { notes: { contains: q.q } },
      ],
    });
  }
  if (q.division_id) and.push({ division_id: q.division_id });
  if (q.pic_id) and.push({ pic_id: q.pic_id });
  if (q.type_id) and.push({ type_id: q.type_id });
  if (q.status?.length) and.push({ status: { in: q.status as StatusCode[] } });
  if (q.deadline_from) and.push({ deadline: { gte: new Date(q.deadline_from) } });
  if (q.deadline_to) and.push({ deadline: { lte: new Date(q.deadline_to) } });
  return { AND: and };
}

export interface AssignmentRow {
  id: number;
  assignment_code: string | null;
  title: string;
  status: StatusCode;
  deadline: Date;
  is_overdue: boolean;
  progress: number;
  activity_count: number;
  member_count: number;
  division: { id: number; name: string };
  pic: { id: number; name: string };
  type: { id: number; name: string };
}

/** Satu sumber kebenaran untuk daftar penugasan (dipakai API dan halaman). */
export async function listAssignments(
  user: CurrentUser,
  q: ListQuery,
): Promise<{ data: AssignmentRow[]; meta: { page: number; pageSize: number; total: number } }> {
  const where = buildWhere(user, q);
  const [col, sortDir] = q.sort.split(":") as [string, "asc" | "desc"];

  const [rows, total] = await Promise.all([
    prisma.assignment.findMany({
      where,
      orderBy: { [col]: sortDir } as Prisma.AssignmentOrderByWithRelationInput,
      skip: (q.page - 1) * q.pageSize,
      take: q.pageSize,
      include: {
        division: { select: { id: true, name: true } },
        pic: { select: { id: true, name: true } },
        type: { select: { id: true, name: true } },
        activities: { where: { is_active: true }, select: { status: true } },
        _count: { select: { members: true } },
      },
    }),
    prisma.assignment.count({ where }),
  ]);

  return {
    data: rows.map((r) => {
      const totalAct = r.activities.length;
      const doneAct = r.activities.filter((a) => a.status === "DON").length;
      return {
        id: r.id,
        assignment_code: r.assignment_code,
        title: r.title,
        status: r.status,
        deadline: r.deadline,
        is_overdue: isOverdue(r.deadline, r.status),
        progress: totalAct === 0 ? 0 : Math.round((doneAct / totalAct) * 100),
        activity_count: totalAct,
        member_count: r._count.members,
        division: r.division,
        pic: r.pic,
        type: r.type,
      };
    }),
    meta: { page: q.page, pageSize: q.pageSize, total },
  };
}
