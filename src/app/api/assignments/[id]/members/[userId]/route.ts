import { prisma } from "@/lib/prisma";
import { errors, ok } from "@/lib/api";
import { getCurrentUser } from "@/lib/session";
import { canWriteAssignment } from "@/lib/scope";
import { parsePositiveInt } from "@/lib/workflow";

// FR-13: hapus keanggotaan penugasan (hard delete relasi; riwayat kerja tetap).
export async function DELETE(
  _req: Request,
  ctx: { params: Promise<{ id: string; userId: string }> },
) {
  try {
    const user = await getCurrentUser();
    if (!user) return errors.unauthenticated();

    const { id: rawId, userId: rawUserId } = await ctx.params;
    const id = parsePositiveInt(rawId);
    const userId = parsePositiveInt(rawUserId);
    if (!id || !userId) return errors.notFound("Anggota");

    const assignment = await prisma.assignment.findUnique({ where: { id } });
    if (!assignment) return errors.notFound("Penugasan");
    if (!canWriteAssignment(user, assignment.division_id)) return errors.forbidden();

    const existing = await prisma.assignmentMember.findUnique({
      where: { assignment_id_user_id: { assignment_id: id, user_id: userId } },
    });
    if (!existing) return errors.notFound("Anggota");

    await prisma.assignmentMember.delete({
      where: { assignment_id_user_id: { assignment_id: id, user_id: userId } },
    });

    return ok({ assignment_id: id, user_id: userId, removed: true });
  } catch (e) {
    return errors.internal(e);
  }
}
