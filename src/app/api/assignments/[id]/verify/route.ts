import { prisma } from "@/lib/prisma";
import { errors, ok } from "@/lib/api";
import { getCurrentUser } from "@/lib/session";
import { canWriteAssignment } from "@/lib/scope";
import { verifySchema } from "@/lib/validators";
import { parsePositiveInt, recordStatusHistory } from "@/lib/workflow";

// FR-23 / BR-51: pengesahan penyelesaian (VRF -> DON).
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
    if (existing.status !== "VRF") return errors.verificationRequired();

    const parsed = verifySchema.safeParse(await req.json().catch(() => ({})));
    if (!parsed.success) return errors.validation(parsed.error);

    const { note, document_url } = parsed.data;
    const now = new Date();

    const updated = await prisma.$transaction(async (tx) => {
      const row = await tx.assignment.update({
        where: { id },
        data: {
          status: "DON",
          verified_by: user.id,
          verified_at: now,
          verification_note: note?.trim() || null,
          ...(document_url !== undefined ? { document_url: document_url || null } : {}),
          updated_by: user.id,
        },
      });
      await recordStatusHistory(tx, {
        entityType: "ASSIGNMENT",
        entityId: id,
        from: "VRF",
        to: "DON",
        actorType: "USER",
        actorId: user.id,
        note: note?.trim() || "Disahkan selesai (BR-51)",
      });
      return row;
    });

    return ok(updated);
  } catch (e) {
    return errors.internal(e);
  }
}
