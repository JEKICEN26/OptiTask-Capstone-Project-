import { prisma } from "@/lib/prisma";
import { errors, ok } from "@/lib/api";
import { getCurrentUser } from "@/lib/session";
import { reopenSchema } from "@/lib/validators";
import { parsePositiveInt, recordStatusHistory } from "@/lib/workflow";

// FR-24 / BR-16: buka kembali penugasan DON -> IPR (hanya Admin, wajib note).
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser();
    if (!user) return errors.unauthenticated();
    if (user.role !== "ADMIN")
      return errors.forbidden("Hanya Admin yang dapat membuka kembali penugasan DON");

    const id = parsePositiveInt((await ctx.params).id);
    if (!id) return errors.notFound("Penugasan");

    const existing = await prisma.assignment.findUnique({ where: { id } });
    if (!existing) return errors.notFound("Penugasan");
    if (!existing.is_active) return errors.assignmentInactive();
    if (existing.status !== "DON") return errors.illegalTransition(existing.status, "IPR");

    const parsed = reopenSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return errors.validation(parsed.error);

    const updated = await prisma.$transaction(async (tx) => {
      const row = await tx.assignment.update({
        where: { id },
        data: {
          status: "IPR",
          verified_by: null,
          verified_at: null,
          verification_note: null,
          updated_by: user.id,
        },
      });
      await recordStatusHistory(tx, {
        entityType: "ASSIGNMENT",
        entityId: id,
        from: "DON",
        to: "IPR",
        actorType: "USER",
        actorId: user.id,
        note: parsed.data.note,
      });
      return row;
    });

    return ok(updated);
  } catch (e) {
    return errors.internal(e);
  }
}
