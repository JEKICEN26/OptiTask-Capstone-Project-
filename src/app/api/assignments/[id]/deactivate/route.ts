import { prisma } from "@/lib/prisma";
import { errors, ok } from "@/lib/api";
import { getCurrentUser } from "@/lib/session";
import { canWriteAssignment } from "@/lib/scope";
import { parsePositiveInt } from "@/lib/workflow";

// FR-14 / BR-25 / BR-27: soft delete berantai ke aktivitas (PARENT).
export async function POST(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser();
    if (!user) return errors.unauthenticated();

    const id = parsePositiveInt((await ctx.params).id);
    if (!id) return errors.notFound("Penugasan");

    const existing = await prisma.assignment.findUnique({ where: { id } });
    if (!existing) return errors.notFound("Penugasan");
    if (!canWriteAssignment(user, existing.division_id)) return errors.forbidden();
    if (!existing.is_active) return ok(existing);

    const updated = await prisma.$transaction(async (tx) => {
      const row = await tx.assignment.update({
        where: { id },
        data: { is_active: false, inactive_reason: "MANUAL", updated_by: user.id },
      });
      await tx.activity.updateMany({
        where: { assignment_id: id, is_active: true },
        data: { is_active: false, inactive_reason: "PARENT" },
      });
      return row;
    });

    return ok(updated);
  } catch (e) {
    return errors.internal(e);
  }
}
