import { STATUS_BY_CODE } from "@/lib/status";
import type { StatusCode } from "@prisma/client";

// BR-22: warna selalu disertai teks, tidak pernah warna saja.
export function StatusBadge({ status }: { status: StatusCode }) {
  const meta = STATUS_BY_CODE.get(status);
  if (!meta) return <span>{status}</span>;
  return (
    <span
      className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] text-ink-2"
      style={{ backgroundColor: meta.tint, borderColor: meta.color }}
    >
      <span
        aria-hidden
        className="h-[7px] w-[7px] rounded-full"
        style={{ backgroundColor: meta.color }}
      />
      <span className="font-mono text-[10px] font-bold" style={{ color: meta.color }}>
        {meta.code}
      </span>
      <span>{meta.short}</span>
    </span>
  );
}
