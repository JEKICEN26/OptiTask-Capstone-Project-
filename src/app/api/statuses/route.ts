import { STATUSES } from "@/lib/status";
import { ok } from "@/lib/api";

// FR-08: daftar status hanya-baca (BR-12).
export async function GET() {
  return ok(
    STATUSES.map((s) => ({
      code: s.code,
      label: s.label,
      short: s.short,
      order: s.order,
      color: s.color,
      terminal: s.terminal,
    })),
  );
}
