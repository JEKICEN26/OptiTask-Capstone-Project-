"use client";

import { Icon } from "@/components/icons";

export default function AssignmentsError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="mx-auto w-full max-w-[1500px] px-5 py-10">
      <div className="mx-auto max-w-md rounded-[10px] border border-line bg-surface p-10 text-center">
        <div className="mx-auto mb-3.5 grid h-16 w-16 place-items-center rounded-full bg-red-50 text-status-can">
          <Icon name="alert" className="h-7 w-7" />
        </div>
        <h1 className="text-base font-bold text-foreground">Gagal memuat daftar penugasan</h1>
        <p className="mt-1 text-xs text-muted">
          {error.message || "Terjadi kesalahan saat mengambil data dari server."}
        </p>
        {error.digest && (
          <p className="mt-2 font-mono text-[11px] text-faint">request_id: {error.digest}</p>
        )}
        <button
          type="button"
          onClick={reset}
          className="mt-5 rounded-lg bg-brand px-4 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-brand-deep"
        >
          Coba lagi
        </button>
      </div>
    </main>
  );
}
