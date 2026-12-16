import type { Prisma, StatusCode } from "@prisma/client";

type Tx = Prisma.TransactionClient;

export function parsePositiveInt(raw: string): number | null {
  const n = Number(raw);
  return Number.isInteger(n) && n > 0 ? n : null;
}

export async function recordStatusHistory(
  tx: Tx,
  params: {
    entityType: "ASSIGNMENT" | "ACTIVITY";
    entityId: number;
    from: StatusCode;
    to: StatusCode;
    actorType?: "USER" | "SYSTEM";
    actorId?: number | null;
    note?: string | null;
  },
) {
  await tx.statusHistory.create({
    data: {
      entity_type: params.entityType,
      entity_id: params.entityId,
      from_status: params.from,
      to_status: params.to,
      actor_type: params.actorType ?? "USER",
      actor_id: params.actorType === "SYSTEM" ? null : (params.actorId ?? null),
      note: params.note ?? null,
    },
  });
}

/**
 * BR-19..BR-24: Sinkronisasi status induk di dalam transaksi perubahan activity.
 * - Jika ada >= 1 activity aktif dan semuanya DON -> induk menjadi VRF (SYSTEM).
 * - Jika ada activity aktif yang belum DON saat induk VRF/DON -> induk kembali ke IPR (SYSTEM).
 */
export async function syncAssignmentFromActivities(
  tx: Tx,
  assignmentId: number,
): Promise<{ status: StatusCode; changed: boolean }> {
  const assignment = await tx.assignment.findUnique({
    where: { id: assignmentId },
    select: { id: true, status: true },
  });
  if (!assignment) throw new Error("Assignment not found during sync");

  const activeActivities = await tx.activity.findMany({
    where: { assignment_id: assignmentId, is_active: true },
    select: { status: true },
  });

  if (activeActivities.length === 0) {
    return { status: assignment.status, changed: false };
  }

  const allDone = activeActivities.every((a) => a.status === "DON");

  if (
    allDone &&
    assignment.status !== "VRF" &&
    assignment.status !== "DON" &&
    assignment.status !== "CAN"
  ) {
    await tx.assignment.update({
      where: { id: assignmentId },
      data: { status: "VRF" },
    });
    await recordStatusHistory(tx, {
      entityType: "ASSIGNMENT",
      entityId: assignmentId,
      from: assignment.status,
      to: "VRF",
      actorType: "SYSTEM",
      note: "Seluruh aktivitas aktif selesai",
    });
    return { status: "VRF", changed: true };
  }

  if (!allDone && (assignment.status === "VRF" || assignment.status === "DON")) {
    await tx.assignment.update({
      where: { id: assignmentId },
      data: {
        status: "IPR",
        verified_by: null,
        verified_at: null,
        verification_note: null,
      },
    });
    await recordStatusHistory(tx, {
      entityType: "ASSIGNMENT",
      entityId: assignmentId,
      from: assignment.status,
      to: "IPR",
      actorType: "SYSTEM",
      note: "Aktivitas belum seluruhnya selesai",
    });
    return { status: "IPR", changed: true };
  }

  return { status: assignment.status, changed: false };
}
