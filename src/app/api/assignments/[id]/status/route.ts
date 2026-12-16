import { prisma } from "@/lib/prisma";
import { errors, fail, ok } from "@/lib/api";
import { getCurrentUser } from "@/lib/session";
import { canWriteAssignment } from "@/lib/scope";
import { canTransition, NOTE_REQUIRED } from "@/lib/status";
import { statusChangeSchema } from "@/lib/validators";
import { parsePositiveInt, recordStatusHistory } from "@/lib/workflow";

// FR-21: ubah status penugasan (Admin / Manager divisi terkait).
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser();
    if (!user) return errors.unauthenticated();

    const id = parsePositiveInt((await ctx.params).id);
    if (!id) return errors.notFound("Penugasan");

    const existing = await prisma.assignment.findUnique({ where: { id } });
    if (!existing) return errors.notFound("Penugasan");
    if (!canWriteAssignment(user, existing.division_id)) return errors.forbidden();
    if (!existing.is_active) return errors.assignmentInactive();

    const parsed = statusChangeSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return errors.validation(parsed.error);

    const { to, note } = parsed.data;
    const check = canTransition("assignment", existing.status, to, "USER");
    if (!check.ok)
      return fail(422, "ILLEGAL_TRANSITION", check.reason ?? "Transisi tidak diizinkan");

    if (NOTE_REQUIRED.includes(to) && !note?.trim()) {
      return fail(400, "VALIDATION_ERROR", "Catatan wajib diisi", {
        note: `Catatan wajib diisi saat memindahkan ke ${to} (BR-16)`,
      });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const row = await tx.assignment.update({
        where: { id },
        data: { status: to, updated_by: user.id },
      });
      await recordStatusHistory(tx, {
        entityType: "ASSIGNMENT",
        entityId: id,
        from: existing.status,
        to,
        actorType: "USER",
        actorId: user.id,
        note: note?.trim() || null,
      });
      return row;
    });

    return ok(updated);
  } catch (e) {
    return errors.internal(e);
  }
}
