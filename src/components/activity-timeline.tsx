"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { StatusCode, UserRole } from "@prisma/client";
import { NOTE_REQUIRED, STATUS_BY_CODE, TRANSITIONS, canTransition } from "@/lib/status";
import { ConfirmDialog } from "./confirm-dialog";
import { StatusBadge } from "./status-badge";

export interface TimelineActivity {
  id: number;
  activity_code: string | null;
  sequence_number: number;
  detail: string;
  status: StatusCode;
  pic_id: number;
  pic: { name: string };
}

export interface HistoryItem {
  id: number;
  entity_type: "ASSIGNMENT" | "ACTIVITY";
  entity_code: string | null;
  from_status: StatusCode;
  to_status: StatusCode;
  actor_type: "USER" | "SYSTEM";
  note: string | null;
  created_at: string;
  actor: { name: string } | null;
}

export default function ActivityTimeline({
  assignmentId,
  activities,
  history,
  users,
  canEditAssignment,
  currentUserId,
  userRole,
}: {
  assignmentId: number;
  activities: TimelineActivity[];
  history: HistoryItem[];
  users: { id: number; name: string }[];
  canEditAssignment: boolean;
  currentUserId: number;
  userRole: UserRole;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [showAdd, setShowAdd] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [detail, setDetail] = useState("");
  const [picId, setPicId] = useState<number>(users[0]?.id ?? 0);
  const [confirmDeactivate, setConfirmDeactivate] = useState<{ id: number; code: string } | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);

  async function addActivity(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const res = await fetch(`/api/assignments/${assignmentId}/activities`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ detail, pic_id: picId }),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => null);
      setError(body?.error?.fields?.detail ?? body?.error?.message ?? "Gagal menambah langkah");
      return;
    }
    setDetail("");
    setShowAdd(false);
    setConfirmDeactivate(null);
    startTransition(() => router.refresh());
  }

  async function changeActivityStatus(act: TimelineActivity, to: StatusCode) {
    setError(null);
    let note: string | null = null;
    if (NOTE_REQUIRED.includes(to)) {
      const input = window.prompt(`Catatan wajib untuk status ${to}:`);
      if (!input || !input.trim()) return;
      note = input.trim();
    }

    const res = await fetch(`/api/activities/${act.id}/status`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ to, note }),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => null);
      setError(body?.error?.message ?? "Gagal mengubah status langkah");
      return;
    }
    setConfirmDeactivate(null);
    startTransition(() => router.refresh());
  }

  async function deactivateActivity(actId: number) {
    setError(null);
    const res = await fetch(`/api/activities/${actId}/deactivate`, { method: "POST" });
    if (!res.ok) {
      const body = await res.json().catch(() => null);
      setError(body?.error?.message ?? "Gagal menonaktifkan langkah");
      return;
    }
    setConfirmDeactivate(null);
    startTransition(() => router.refresh());
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setShowHistory(false)}
            className={`text-[10px] font-bold uppercase tracking-wider ${
              !showHistory ? "text-brand" : "text-muted hover:text-foreground"
            }`}
          >
            Linimasa ({activities.length})
          </button>
          <button
            type="button"
            onClick={() => setShowHistory(true)}
            className={`text-[10px] font-bold uppercase tracking-wider ${
              showHistory ? "text-brand" : "text-muted hover:text-foreground"
            }`}
          >
            Riwayat ({history.length})
          </button>
        </div>
        {canEditAssignment && !showHistory && (
          <button
            type="button"
            onClick={() => setShowAdd((v) => !v)}
            className="text-xs font-semibold text-brand hover:underline"
          >
            {showAdd ? "Tutup" : "+ Langkah"}
          </button>
        )}
      </div>

      {error && (
        <div className="rounded-lg border border-status-can/30 bg-red-50 px-3 py-2 text-xs font-medium text-status-can">
          {error}
        </div>
      )}

      {showAdd && !showHistory && (
        <form
          onSubmit={addActivity}
          className="space-y-2 rounded-lg border border-line bg-canvas p-3"
        >
          <input
            value={detail}
            onChange={(e) => setDetail(e.target.value)}
            required
            minLength={5}
            maxLength={500}
            placeholder="Rincian langkah aktivitas..."
            className="w-full rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs text-foreground focus:outline-2 focus:outline-brand"
          />
          <div className="flex gap-2">
            <select
              value={picId}
              onChange={(e) => setPicId(Number(e.target.value))}
              className="flex-1 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs text-foreground"
            >
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
            <button
              type="submit"
              disabled={pending}
              className="rounded-lg bg-brand px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-deep disabled:opacity-50"
            >
              Tambah
            </button>
          </div>
        </form>
      )}

      {!showHistory ? (
        <ol className="space-y-0">
          {activities.map((a, idx) => {
            const isLast = idx === activities.length - 1;
            const meta = STATUS_BY_CODE.get(a.status);
            const canMove = canEditAssignment || (userRole === "PIC" && a.pic_id === currentUserId);
            const nextStatuses = TRANSITIONS[a.status].filter(
              (to) => canTransition("activity", a.status, to, "USER").ok,
            );

            return (
              <li key={a.id} className="relative flex items-start gap-2.5 pb-4 last:pb-0">
                {!isLast && (
                  <span
                    aria-hidden
                    className="absolute left-[11px] top-6 bottom-0.5 w-0.5 bg-line"
                  />
                )}
                <span
                  className="relative z-10 grid h-6 w-6 shrink-0 place-items-center rounded-full border text-[10px] font-bold"
                  style={{
                    backgroundColor: meta?.tint ?? "#F1F5F9",
                    borderColor: meta?.color ?? "#94A3B8",
                    color: meta?.color ?? "#334155",
                  }}
                >
                  {a.sequence_number}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[13px] font-medium leading-snug text-foreground">
                      {a.detail}
                    </p>
                    <StatusBadge status={a.status} />
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-faint">
                    <span>{a.pic.name}</span>
                    {a.activity_code && <span className="font-mono">{a.activity_code}</span>}
                    {canMove && nextStatuses.length > 0 && (
                      <select
                        aria-label={`Ubah status langkah ${a.sequence_number}`}
                        value=""
                        disabled={pending}
                        onChange={(e) => {
                          if (e.target.value)
                            void changeActivityStatus(a, e.target.value as StatusCode);
                        }}
                        className="rounded border border-line bg-surface px-1.5 py-0.5 text-[11px] text-ink-2"
                      >
                        <option value="">Pindah ke...</option>
                        {nextStatuses.map((to) => (
                          <option key={to} value={to}>
                            {to} — {STATUS_BY_CODE.get(to)?.short}
                          </option>
                        ))}
                      </select>
                    )}
                    {canEditAssignment && (
                      <button
                        type="button"
                        disabled={pending}
                        onClick={() =>
                          setConfirmDeactivate({
                            id: a.id,
                            code: a.activity_code ?? `Langkah ${a.sequence_number}`,
                          })
                        }
                        className="text-[10px] text-muted hover:text-status-can"
                      >
                        Nonaktifkan
                      </button>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
          {activities.length === 0 && (
            <li className="py-2 text-xs text-muted">Belum ada aktivitas pada penugasan ini.</li>
          )}
        </ol>
      ) : (
        <ul className="max-h-72 space-y-2 overflow-y-auto pr-1 text-xs">
          {history.map((h) => (
            <li key={h.id} className="rounded-lg border border-line bg-canvas px-3 py-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-semibold text-foreground">
                  {h.entity_type === "ACTIVITY" ? (h.entity_code ?? "ACT") : "ASG"}: {h.from_status}{" "}
                  → {h.to_status}
                </span>
                <span className="text-[10px] text-faint">
                  {h.created_at.slice(0, 16).replace("T", " ")}
                </span>
              </div>
              <div className="mt-0.5 text-[11px] text-muted">
                {h.actor_type === "SYSTEM" ? "SYSTEM (otomatis)" : (h.actor?.name ?? "Pengguna")}
                {h.note ? ` · ${h.note}` : ""}
              </div>
            </li>
          ))}
          {history.length === 0 && (
            <li className="py-2 text-muted">Belum ada riwayat perubahan status.</li>
          )}
        </ul>
      )}

      <ConfirmDialog
        open={Boolean(confirmDeactivate)}
        title="Nonaktifkan Aktivitas?"
        message={`Aktivitas ${confirmDeactivate?.code ?? ""} akan dinonaktifkan (soft delete) dan status penugasan induk akan disinkronkan ulang.`}
        pending={pending}
        onCancel={() => setConfirmDeactivate(null)}
        onConfirm={() => {
          if (confirmDeactivate) void deactivateActivity(confirmDeactivate.id);
        }}
      />
    </div>
  );
}
