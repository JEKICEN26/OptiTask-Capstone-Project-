import { prisma } from "@/lib/prisma";
import { errors, ok } from "@/lib/api";
import { getCurrentUser } from "@/lib/session";
import { canWriteAssignment } from "@/lib/scope";
import { parsePositiveInt, syncAssignmentFromActivities } from "@/lib/workflow";

// FR-20 / BR-25 / BR-29: soft delete aktivitas (MANUAL) + sinkronisasi induk.
export async function POST(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser();
    if (!user) return errors.unauthenticated();

    const id = parsePositiveInt((await ctx.params).id);
    if (!id) return errors.notFound("Aktivitas");

    const existing = await prisma.activity.findUnique({
      where: { id },
      include: { assignment: { select: { division_id: true } } },
    });
    if (!existing) return errors.notFound("Aktivitas");
    if (!canWriteAssignment(user, existing.assignment.division_id)) return errors.forbidden();
    if (!existing.is_active) return ok({ activity: existing });

    const result = await prisma.$transaction(async (tx) => {
      const activity = await tx.activity.update({
        where: { id },
        data: { is_active: false, inactive_reason: "MANUAL" },
      });
      const sync = await syncAssignmentFromActivities(tx, existing.assignment_id);
      return { activity, assignment: { id: existing.assignment_id, ...sync } };
    });

    return ok(result);
  } catch (e) {
    return errors.internal(e);
  }
}
