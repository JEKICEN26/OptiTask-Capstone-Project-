import { prisma } from "@/lib/prisma";
import { errors, fail, ok } from "@/lib/api";
import { getCurrentUser } from "@/lib/session";
import { canWriteAssignment } from "@/lib/scope";
import { canTransition, NOTE_REQUIRED } from "@/lib/status";
import { statusChangeSchema } from "@/lib/validators";
import {
  parsePositiveInt,
  recordStatusHistory,
  syncAssignmentFromActivities,
} from "@/lib/workflow";

// FR-18 / FR-19 / BR-17 / BR-18 / BR-20..BR-24: ubah status langkah & sinkronisasi induk.
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser();
    if (!user) return errors.unauthenticated();

    const id = parsePositiveInt((await ctx.params).id);
    if (!id) return errors.notFound("Aktivitas");

    const existing = await prisma.activity.findUnique({
      where: { id },
      include: { assignment: { select: { id: true, division_id: true, is_active: true } } },
    });
    if (!existing) return errors.notFound("Aktivitas");
    if (!existing.is_active || !existing.assignment.is_active) return errors.assignmentInactive();

    const isManagerOrAdmin = canWriteAssignment(user, existing.assignment.division_id);
    if (!isManagerOrAdmin) {
      if (user.role !== "PIC") return errors.forbidden();
      if (existing.pic_id !== user.id) return errors.notOwner();
    }

    const parsed = statusChangeSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return errors.validation(parsed.error);

    const { to, note } = parsed.data;
    const check = canTransition("activity", existing.status, to, "USER");
    if (!check.ok)
      return fail(422, "ILLEGAL_TRANSITION", check.reason ?? "Transisi tidak diizinkan");

    if (NOTE_REQUIRED.includes(to) && !note?.trim()) {
      return fail(400, "VALIDATION_ERROR", "Catatan wajib diisi", {
        note: `Catatan wajib diisi saat memindahkan ke ${to} (BR-16)`,
      });
    }

    // BR-17: tidak boleh DON jika ada pendahulu aktif yang belum DON.
    if (to === "DON") {
      const blocking = await prisma.activity.findFirst({
        where: {
          assignment_id: existing.assignment_id,
          is_active: true,
          sequence_number: { lt: existing.sequence_number },
          status: { not: "DON" },
        },
        orderBy: { sequence_number: "asc" },
      });
      if (blocking) {
        return errors.predecessorIncomplete(
          `Langkah ${blocking.sequence_number} (${blocking.status}) harus selesai (DON) terlebih dahulu (BR-17)`,
        );
      }
    }

    // BR-18: tidak boleh mulai IPR jika ada pendahulu aktif yang masih NST.
    if (
      to === "IPR" &&
      existing.status !== "WTG" &&
      existing.status !== "HLD" &&
      existing.status !== "DON"
    ) {
      const nstPred = await prisma.activity.findFirst({
        where: {
          assignment_id: existing.assignment_id,
          is_active: true,
          sequence_number: { lt: existing.sequence_number },
          status: "NST",
        },
        orderBy: { sequence_number: "asc" },
      });
      if (nstPred) {
        return errors.predecessorIncomplete(
          `Langkah ${nstPred.sequence_number} masih Belum Mulai (NST); selesaikan atau mulai pendahulu lebih dulu (BR-18)`,
        );
      }
    }

    const result = await prisma.$transaction(async (tx) => {
      const activity = await tx.activity.update({
        where: { id },
        data: { status: to },
        include: { pic: { select: { id: true, name: true } } },
      });
      await recordStatusHistory(tx, {
        entityType: "ACTIVITY",
        entityId: id,
        from: existing.status,
        to,
        actorType: "USER",
        actorId: user.id,
        note: note?.trim() || null,
      });

      const sync = await syncAssignmentFromActivities(tx, existing.assignment_id);
      return {
        activity,
        assignment: {
          id: existing.assignment_id,
          status: sync.status,
          status_changed: sync.changed,
        },
      };
    });

    return ok(result);
  } catch (e) {
    return errors.internal(e);
  }
}
