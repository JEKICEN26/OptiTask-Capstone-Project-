import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { assignmentCreateSchema } from "@/lib/validators";
import { errors, fail, ok } from "@/lib/api";
import { getCurrentUser } from "@/lib/session";
import { formatAssignmentCode } from "@/lib/codes";
import { listAssignments, parseListParams } from "@/lib/assignment-list";

// FR-09 + FR-10: daftar dengan filter, paginasi, dan cakupan per peran.
export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) return errors.unauthenticated();

  const parsed = parseListParams(new URL(req.url));
  if (!parsed.success) return errors.validation(parsed.error);

  const { data, meta } = await listAssignments(user, parsed.data);
  return ok(data, meta);
}

// FR-11: buat penugasan dengan kode otomatis di dalam satu transaksi.
export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return errors.unauthenticated();
  if (user.role === "PIC") return errors.forbidden("PIC tidak dapat membuat penugasan");

  const parsed = assignmentCreateSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return errors.validation(parsed.error);
  const input = parsed.data;

  const [division, pic, type, members] = await Promise.all([
    prisma.division.findUnique({ where: { id: input.division_id } }),
    prisma.user.findUnique({ where: { id: input.pic_id } }),
    prisma.assignmentType.findUnique({ where: { id: input.type_id } }),
    input.member_ids.length
      ? prisma.user.findMany({
          where: { id: { in: input.member_ids } },
          select: { id: true, is_active: true },
        })
      : Promise.resolve([]),
  ]);

  if (!division || !division.is_active)
    return fail(400, "VALIDATION_ERROR", "Data tidak valid", {
      division_id: "Divisi tidak ditemukan atau nonaktif",
    });
  if (!type || !type.is_active)
    return fail(400, "VALIDATION_ERROR", "Data tidak valid", {
      type_id: "Jenis penugasan tidak ditemukan atau nonaktif",
    });
  if (!pic || !pic.is_active) return errors.picInactive();
  if (user.role === "MANAGER" && pic.division_id !== user.division_id)
    return errors.picOutOfDivision();
  if (members.some((m) => !m.is_active)) return errors.picInactive();

  try {
    const created = await prisma.$transaction(async (tx) => {
      const a = await tx.assignment.create({
        data: {
          title: input.title,
          division_id: input.division_id,
          pic_id: input.pic_id,
          type_id: input.type_id,
          deadline: new Date(input.deadline),
          notes: input.notes ?? null,
          document_url: input.document_url ?? null,
          created_by: user.id,
          updated_by: user.id,
        },
      });

      const withCode = await tx.assignment.update({
        where: { id: a.id },
        data: { assignment_code: formatAssignmentCode(a.id) },
      });

      await tx.statusHistory.create({
        data: {
          entity_type: "ASSIGNMENT",
          entity_id: a.id,
          from_status: "NST",
          to_status: "NST",
          actor_type: "USER",
          actor_id: user.id,
          note: "Penugasan dibuat",
        },
      });

      if (input.member_ids.length) {
        await tx.assignmentMember.createMany({
          data: input.member_ids.map((uid) => ({
            assignment_id: a.id,
            user_id: uid,
            added_by: user.id,
          })),
        });
      }

      return withCode;
    });

    return ok(created, undefined, 201);
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return errors.duplicateCode();
    }
    return errors.internal(e);
  }
}
