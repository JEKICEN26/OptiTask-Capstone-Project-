"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { StatusCode, UserRole } from "@prisma/client";
import { NOTE_REQUIRED, STATUS_BY_CODE, TRANSITIONS, canTransition } from "@/lib/status";
import { ConfirmDialog } from "./confirm-dialog";

export default function AssignmentDetailActions({
  assignmentId,
  status,
  isActive,
  documentUrl,
  canEdit,
  userRole,
}: {
  assignmentId: number;
  status: StatusCode;
  isActive: boolean;
  documentUrl: string | null;
  canEdit: boolean;
  userRole: UserRole;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"verify" | "status" | "reopen">("status");
  const [target, setTarget] = useState<StatusCode | "">("");
  const [note, setNote] = useState("");
  const [docUrl, setDocUrl] = useState(documentUrl ?? "");
  const [error, setError] = useState<string | null>(null);
  const [confirmToggle, setConfirmToggle] = useState(false);
  const [pending, startTransition] = useTransition();

  if (!canEdit) return null;

  const legalStatuses = TRANSITIONS[status].filter(
    (to) => canTransition("assignment", status, to, "USER").ok,
  );

  function openModal(nextMode: "verify" | "status" | "reopen") {
    setError(null);
    setNote("");
    setDocUrl(documentUrl ?? "");
    setMode(nextMode);
    if (nextMode === "verify") setTarget("DON");
    else if (nextMode === "reopen") setTarget("IPR");
    else setTarget(legalStatuses[0] ?? "");
    setOpen(true);
  }

  async function submitModal(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    let url = `/api/assignments/${assignmentId}/status`;
    let payload: Record<string, unknown> = { to: target, note: note.trim() || null };

    if (mode === "verify" && target === "DON") {
      url = `/api/assignments/${assignmentId}/verify`;
      payload = { note: note.trim() || null, document_url: docUrl.trim() || null };
    } else if (mode === "reopen") {
      url = `/api/assignments/${assignmentId}/reopen`;
      payload = { note: note.trim() };
    }

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const body = await res.json().catch(() => null);
      setError(body?.error?.fields?.note ?? body?.error?.message ?? "Gagal memperbarui status");
      return;
    }

    setOpen(false);
    setConfirmToggle(false);
    startTransition(() => router.refresh());
  }

  async function toggleActive() {
    setError(null);
    const endpoint = isActive ? "deactivate" : "reactivate";
    const res = await fetch(`/api/assignments/${assignmentId}/${endpoint}`, { method: "POST" });
    if (!res.ok) {
      const body = await res.json().catch(() => null);
      setError(body?.error?.message ?? "Gagal mengubah status aktif");
      return;
    }
    setConfirmToggle(false);
    startTransition(() => router.refresh());
  }

  return (
    <div className="space-y-2 border-t border-line pt-3">
      <div className="flex flex-wrap gap-2">
        {isActive && status === "VRF" && (
          <button
            type="button"
            onClick={() => openModal("verify")}
            className="flex-1 rounded-lg bg-brand px-3.5 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-brand-deep"
          >
            Sahkan Penyelesaian
          </button>
        )}
        {isActive && status !== "VRF" && legalStatuses.length > 0 && (
          <button
            type="button"
            onClick={() => openModal("status")}
            className="flex-1 rounded-lg bg-brand px-3.5 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-brand-deep"
          >
            Ubah Status
          </button>
        )}
        {isActive && status === "DON" && userRole === "ADMIN" && (
          <button
            type="button"
            onClick={() => openModal("reopen")}
            className="flex-1 rounded-lg border border-line bg-surface px-3.5 py-2 text-[13px] font-medium text-ink-2 hover:bg-hover"
          >
            Buka Kembali
          </button>
        )}
        <button
          type="button"
          disabled={pending}
          onClick={() => setConfirmToggle(true)}
          className="rounded-lg border border-line bg-surface px-3 py-2 text-xs font-medium text-muted hover:bg-hover hover:text-status-can disabled:opacity-50"
        >
          {isActive ? "Nonaktifkan" : "Aktifkan Kembali"}
        </button>
      </div>

      <ConfirmDialog
        open={confirmToggle}
        title={isActive ? "Nonaktifkan Penugasan?" : "Aktifkan Kembali Penugasan?"}
        message={
          isActive
            ? "Penugasan dan seluruh aktivitasnya akan dinonaktifkan (soft delete) dan disembunyikan dari daftar aktif."
            : "Penugasan beserta aktivitas yang dinonaktifkan oleh induk akan diaktifkan kembali."
        }
        danger={isActive}
        pending={pending}
        onCancel={() => setConfirmToggle(false)}
        onConfirm={() => void toggleActive()}
      />

      {error && !open && <p className="text-xs text-status-can">{error}</p>}

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 p-4">
          <div className="w-full max-w-[540px] rounded-[14px] bg-surface p-6 shadow-xl">
            <h3 className="text-lg font-bold text-foreground">
              {mode === "verify"
                ? "Pengesahan Penyelesaian (VRF → DON)"
                : mode === "reopen"
                  ? "Buka Kembali Penugasan (DON → IPR)"
                  : "Ubah Status Penugasan"}
            </h3>
            <form onSubmit={submitModal} className="mt-4 space-y-3.5">
              {mode === "verify" && (
                <div className="space-y-2">
                  {[
                    {
                      code: "DON" as StatusCode,
                      title: "Sahkan & Tutup (DON)",
                      desc: "Menyetujui penyelesaian seluruh aktivitas.",
                    },
                    {
                      code: "IPR" as StatusCode,
                      title: "Kembalikan ke In Progress (IPR)",
                      desc: "Revisi diperlukan sebelum disahkan.",
                    },
                  ].map((opt) => (
                    <label
                      key={opt.code}
                      className={`flex cursor-pointer items-start gap-2.5 rounded-lg border p-3 ${
                        target === opt.code
                          ? "border-brand bg-brand-tint"
                          : "border-line bg-surface"
                      }`}
                    >
                      <input
                        type="radio"
                        name="verify_choice"
                        checked={target === opt.code}
                        onChange={() => setTarget(opt.code)}
                        className="mt-0.5 accent-brand"
                      />
                      <div>
                        <div className="text-[13px] font-semibold text-foreground">{opt.title}</div>
                        <div className="text-[11px] text-muted">{opt.desc}</div>
                      </div>
                    </label>
                  ))}
                </div>
              )}

              {mode === "status" && (
                <label className="block">
                  <span className="text-[11px] font-semibold text-foreground">Status Tujuan</span>
                  <select
                    value={target}
                    onChange={(e) => setTarget(e.target.value as StatusCode)}
                    className="mt-1 w-full rounded-lg border border-line bg-surface px-3 py-2 text-[13px] text-foreground focus:outline-2 focus:outline-brand"
                  >
                    {legalStatuses.map((code) => (
                      <option key={code} value={code}>
                        {code} — {STATUS_BY_CODE.get(code)?.short}
                      </option>
                    ))}
                  </select>
                </label>
              )}

              {mode === "verify" && target === "DON" && (
                <label className="block">
                  <span className="text-[11px] font-semibold text-foreground">
                    Tautan Dokumen / Berita Acara (opsional)
                  </span>
                  <input
                    type="url"
                    value={docUrl}
                    onChange={(e) => setDocUrl(e.target.value)}
                    placeholder="https://..."
                    className="mt-1 w-full rounded-lg border border-line bg-surface px-3 py-2 text-[13px] text-foreground focus:outline-2 focus:outline-brand"
                  />
                </label>
              )}

              <label className="block">
                <span className="text-[11px] font-semibold text-foreground">
                  Catatan{" "}
                  {mode === "reopen" || (target && NOTE_REQUIRED.includes(target as StatusCode))
                    ? "*"
                    : "(opsional)"}
                </span>
                <textarea
                  rows={3}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  required={
                    mode === "reopen" ||
                    Boolean(target && NOTE_REQUIRED.includes(target as StatusCode))
                  }
                  placeholder="Tuliskan catatan atau alasan perubahan status..."
                  className="mt-1 w-full rounded-lg border border-line bg-surface px-3 py-2 text-[13px] text-foreground focus:outline-2 focus:outline-brand"
                />
              </label>

              {error && <p className="text-xs font-medium text-status-can">{error}</p>}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-lg border border-line bg-surface px-4 py-2 text-[13px] font-medium text-ink-2 hover:bg-hover"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={pending}
                  className="rounded-lg bg-brand px-4 py-2 text-[13px] font-semibold text-white hover:bg-brand-deep disabled:opacity-50"
                >
                  {pending ? "Menyimpan..." : "Simpan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
