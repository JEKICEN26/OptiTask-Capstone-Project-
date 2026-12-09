import type { StatusCode } from "@prisma/client";

// Sumber kebenaran tampilan status. Disimpan di kode, bukan di basis data,
// karena BR-12 melarang status kustom (lihat docs/erd.md §5).
export interface StatusMeta {
  code: StatusCode;
  label: string;
  short: string;
  order: number;
  /** BR-22: warna harus selalu disertai teks, bukan warna saja. */
  color: string;
  terminal: boolean;
}

export const STATUSES: StatusMeta[] = [
  { code: "NST", label: "Not Started", short: "Belum mulai", order: 1, color: "#9CA3AF", terminal: false },
  { code: "INT", label: "Initiated", short: "Diinisiasi", order: 2, color: "#60A5FA", terminal: false },
  { code: "PLN", label: "Planning", short: "Direncanakan", order: 3, color: "#818CF8", terminal: false },
  { code: "WTG", label: "Waiting", short: "Menunggu", order: 4, color: "#FBBF24", terminal: false },
  { code: "IPR", label: "In Progress", short: "Dikerjakan", order: 5, color: "#2563EB", terminal: false },
  { code: "HLD", label: "On Hold", short: "Ditahan", order: 6, color: "#F97316", terminal: false },
  { code: "VRF", label: "Waiting Verification", short: "Menunggu verifikasi", order: 7, color: "#0D9488", terminal: false },
  { code: "DON", label: "Done", short: "Selesai", order: 8, color: "#16A34A", terminal: true },
  { code: "CAN", label: "Cancelled", short: "Dibatalkan", order: 9, color: "#DC2626", terminal: true },
];

export const STATUS_BY_CODE = new Map(STATUSES.map((s) => [s.code, s]));

/**
 * BR-14: transisi legal (docs/business-rules.md bagian C.2).
 * Berlaku untuk assignment maupun activity; aturan tambahan per entitas
 * ditangani oleh canTransition().
 */
export const TRANSITIONS: Record<StatusCode, StatusCode[]> = {
  NST: ["INT", "CAN"],
  INT: ["PLN", "CAN"],
  PLN: ["IPR", "CAN"],
  WTG: ["IPR", "CAN"],
  IPR: ["WTG", "HLD", "DON", "VRF", "CAN"],
  HLD: ["IPR", "CAN"],
  VRF: ["DON", "IPR", "CAN"],
  DON: ["IPR"], // reopen: hanya Admin (BR-16)
  CAN: [], // final
};

/** Status yang mewajibkan catatan alasan (BR-16). */
export const NOTE_REQUIRED: StatusCode[] = ["WTG", "HLD", "CAN"];

export type Entity = "assignment" | "activity";

/**
 * BR-14 + BR-51: assignment tidak boleh langsung ke DON (harus lewat VRF),
 * dan perpindahan ke VRF hanya dilakukan sistem, bukan pengguna.
 */
export function canTransition(
  entity: Entity,
  from: StatusCode,
  to: StatusCode,
  actor: "USER" | "SYSTEM" = "USER",
): { ok: boolean; reason?: string } {
  if (!TRANSITIONS[from].includes(to)) {
    return { ok: false, reason: `Transisi ${from} → ${to} tidak diizinkan` };
  }
  if (entity === "assignment") {
    if (to === "VRF" && actor === "USER") {
      return { ok: false, reason: "Status VRF hanya ditetapkan sistem (BR-20)" };
    }
    if (from === "IPR" && to === "DON") {
      return { ok: false, reason: "Assignment harus melewati VRF sebelum DON (BR-51)" };
    }
    if (from === "DON") {
      return { ok: false, reason: "DON hanya dapat dibuka lewat endpoint /reopen (BR-16)" };
    }
  }
  if (entity === "activity" && to === "VRF") {
    return { ok: false, reason: "VRF tidak berlaku untuk aktivitas" };
  }
  return { ok: true };
}

/** BR-39: terlambat = lewat tenggat dan belum selesai/dibatalkan. */
export function isOverdue(deadline: Date, status: StatusCode, now = new Date()): boolean {
  if (status === "DON" || status === "CAN") return false;
  const end = new Date(deadline);
  end.setHours(23, 59, 59, 999);
  return end.getTime() < now.getTime();
}
