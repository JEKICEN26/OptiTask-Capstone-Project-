"use client";

import { Icon } from "./icons";

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Ya",
  cancelLabel = "Tidak",
  danger = true,
  pending = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  pending?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 p-4"
    >
      <div className="w-full max-w-[420px] rounded-[14px] border border-line bg-surface p-6 shadow-xl">
        <div className="flex items-start gap-3">
          <span
            className={`grid h-10 w-10 shrink-0 place-items-center rounded-full ${
              danger ? "bg-red-50 text-status-can" : "bg-brand-tint text-brand"
            }`}
          >
            <Icon name="alert" className="h-5 w-5" />
          </span>
          <div>
            <h3 className="text-base font-bold text-foreground">{title}</h3>
            <p className="mt-1 text-[13px] leading-relaxed text-muted">{message}</p>
          </div>
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            disabled={pending}
            onClick={onCancel}
            className="rounded-lg border border-line bg-surface px-4 py-2 text-[13px] font-medium text-ink-2 hover:bg-hover disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={onConfirm}
            className={`rounded-lg px-4 py-2 text-[13px] font-semibold text-white disabled:opacity-50 ${
              danger ? "bg-status-can hover:opacity-90" : "bg-brand hover:bg-brand-deep"
            }`}
          >
            {pending ? "Memproses..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
