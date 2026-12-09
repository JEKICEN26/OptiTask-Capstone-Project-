import { STATUS_BY_CODE } from "@/lib/status";
import type { StatusCode } from "@prisma/client";

// BR-22: warna selalu disertai teks, tidak pernah warna saja.
export function StatusBadge({ status }: { status: StatusCode }) {
  const meta = STATUS_BY_CODE.get(status);
  if (!meta) return <span>{status}</span>;
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-neutral-200 px-2 py-0.5 text-xs">
      <span aria-hidden className="h-2 w-2 rounded-full" style={{ backgroundColor: meta.color }} />
      <span className="font-mono text-[10px] text-neutral-500">{meta.code}</span>
      <span>{meta.short}</span>
    </span>
  );
}
