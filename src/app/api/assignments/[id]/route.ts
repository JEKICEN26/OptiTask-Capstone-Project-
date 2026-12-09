import { prisma } from "@/lib/prisma";
import { assignmentUpdateSchema } from "@/lib/validators";
import { errors, ok } from "@/lib/api";
import { getCurrentUser } from "@/lib/session";
import { canWriteAssignment, readScope } from "@/lib/scope";
import { isOverdue } from "@/lib/status";

// FR-15: detail penugasan, dibatasi cakupan baca.
export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return errors.unauthenticated();

  const id = Number((await ctx.params).id);
  if (!Number.isInteger(id)) return errors.notFound("Penugasan");

  const row = await prisma.assignment.findFirst({
    where: { AND: [{ id }, readScope(user)] },
    include: {
      division: true,
      type: true,
      pic: { select: { id: true, name: true, email: true } },
      verifier: { select: { id: true, name: true } },
      members: { include: { user: { select: { id: true, name: true } } } },
      activities: {
        where: { is_active: true },
        orderBy: { sequence_number: "asc" },
        include: { pic: { select: { id: true, name: true } } },
      },
    },
  });

  if (!row) return errors.notFound("Penugasan");

  return ok({
    ...row,
    is_overdue: isOverdue(row.deadline, row.status),
    can_edit: canWriteAssignment(user, row.division_id),
  });
}

// FR-12: ubah metadata. Kode tidak berubah (BR-03).
export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return errors.unauthenticated();

  const id = Number((await ctx.params).id);
  if (!Number.isInteger(id)) return errors.notFound("Penugasan");

  const existing = await prisma.assignment.findUnique({ where: { id } });
  if (!existing) return errors.notFound("Penugasan");
  if (!canWriteAssignment(user, existing.division_id)) return errors.forbidden();

  const parsed = assignmentUpdateSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return errors.validation(parsed.error);

  const data: Record<string, unknown> = { ...parsed.data, updated_by: user.id };
  if (parsed.data.deadline) data.deadline = new Date(parsed.data.deadline);

  const row = await prisma.assignment.update({ where: { id }, data });
  return ok(row);
}
