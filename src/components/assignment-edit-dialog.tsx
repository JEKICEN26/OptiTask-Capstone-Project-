"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ConfirmDialog } from "./confirm-dialog";

interface Option {
  id: number;
  name: string;
}

export default function AssignmentEditDialog({
  assignment,
  divisions,
  types,
  users,
}: {
  assignment: {
    id: number;
    title: string;
    division_id: number;
    type_id: number;
    pic_id: number;
    deadline: string;
    notes: string | null;
    document_url: string | null;
    members: { user_id: number; user: { id: number; name: string } }[];
  };
  divisions: Option[];
  types: Option[];
  users: Option[];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [newMemberId, setNewMemberId] = useState<number>(0);
  const [confirmRemove, setConfirmRemove] = useState<{ id: number; name: string } | null>(null);

  const memberIds = new Set(assignment.members.map((m) => m.user_id));
  const candidateMembers = users.filter((u) => u.id !== assignment.pic_id && !memberIds.has(u.id));

  async function saveMetadata(formData: FormData) {
    setError(null);
    const payload = {
      title: String(formData.get("title") ?? ""),
      division_id: Number(formData.get("division_id")),
      type_id: Number(formData.get("type_id")),
      pic_id: Number(formData.get("pic_id")),
      deadline: String(formData.get("deadline") ?? ""),
      notes: String(formData.get("notes") ?? "") || null,
      document_url: String(formData.get("document_url") ?? "") || null,
    };

    const res = await fetch(`/api/assignments/${assignment.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => null);
      setError(body?.error?.message ?? "Gagal menyimpan perubahan");
      return;
    }
    setOpen(false);
    setConfirmRemove(null);
    startTransition(() => router.refresh());
  }

  async function addMember() {
    if (!newMemberId) return;
    setError(null);
    const res = await fetch(`/api/assignments/${assignment.id}/members`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id: newMemberId }),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => null);
      setError(body?.error?.message ?? "Gagal menambah anggota");
      return;
    }
    setNewMemberId(0);
    setConfirmRemove(null);
    startTransition(() => router.refresh());
  }

  async function removeMember(userId: number) {
    setError(null);
    const res = await fetch(`/api/assignments/${assignment.id}/members/${userId}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      const body = await res.json().catch(() => null);
      setError(body?.error?.message ?? "Gagal menghapus anggota");
      return;
    }
    setConfirmRemove(null);
    startTransition(() => router.refresh());
  }

  const inputClass =
    "mt-1 w-full rounded-lg border border-line bg-surface px-3 py-2 text-[13px] text-foreground focus:outline-2 focus:-outline-offset-1 focus:outline-brand";

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setError(null);
          setOpen(true);
        }}
        className="rounded-lg border border-line bg-surface px-3 py-2 text-xs font-medium text-ink-2 hover:bg-hover"
      >
        Edit Metadata
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-foreground/40 p-4 sm:items-center">
          <div className="w-full max-w-[680px] rounded-[14px] bg-surface p-6 shadow-xl">
            <div>
              <h3 className="text-lg font-bold text-foreground">Edit Metadata &amp; Anggota</h3>
            </div>

            <form action={saveMetadata} className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <label className="sm:col-span-2">
                <span className="text-[11px] font-semibold text-foreground">Judul</span>
                <input
                  name="title"
                  defaultValue={assignment.title}
                  required
                  minLength={5}
                  maxLength={150}
                  className={inputClass}
                />
              </label>

              <label>
                <span className="text-[11px] font-semibold text-foreground">Divisi</span>
                <select
                  name="division_id"
                  defaultValue={assignment.division_id}
                  className={inputClass}
                >
                  {divisions.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                <span className="text-[11px] font-semibold text-foreground">Jenis Penugasan</span>
                <select name="type_id" defaultValue={assignment.type_id} className={inputClass}>
                  {types.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                <span className="text-[11px] font-semibold text-foreground">PIC Utama</span>
                <select name="pic_id" defaultValue={assignment.pic_id} className={inputClass}>
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                <span className="text-[11px] font-semibold text-foreground">Tenggat</span>
                <input
                  type="date"
                  name="deadline"
                  defaultValue={assignment.deadline}
                  required
                  className={inputClass}
                />
              </label>

              <label className="sm:col-span-2">
                <span className="text-[11px] font-semibold text-foreground">
                  Tautan Dokumen (opsional)
                </span>
                <input
                  type="url"
                  name="document_url"
                  defaultValue={assignment.document_url ?? ""}
                  placeholder="https://..."
                  className={inputClass}
                />
              </label>

              <label className="sm:col-span-2">
                <span className="text-[11px] font-semibold text-foreground">Catatan</span>
                <textarea
                  name="notes"
                  rows={2}
                  maxLength={1000}
                  defaultValue={assignment.notes ?? ""}
                  className={inputClass}
                />
              </label>

              {error && (
                <p className="sm:col-span-2 text-xs font-medium text-status-can">{error}</p>
              )}

              <div className="sm:col-span-2 flex justify-end gap-2">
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
                  {pending ? "Menyimpan..." : "Simpan Metadata"}
                </button>
              </div>
            </form>

            <div className="mt-5 border-t border-line pt-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-muted">
                Anggota Tim ({assignment.members.length})
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {assignment.members.map((m) => (
                  <span
                    key={m.user_id}
                    className="inline-flex items-center gap-1.5 rounded-full border border-brand-soft bg-brand-tint px-2.5 py-1 text-xs font-medium text-brand-deep"
                  >
                    {m.user.name}
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() => setConfirmRemove({ id: m.user_id, name: m.user.name })}
                      className="text-brand-deep/70 hover:text-status-can"
                      aria-label={`Hapus ${m.user.name}`}
                    >
                      ×
                    </button>
                  </span>
                ))}
                {assignment.members.length === 0 && (
                  <span className="text-xs text-faint">Belum ada anggota tambahan.</span>
                )}
              </div>
              {candidateMembers.length > 0 && (
                <div className="mt-3 flex gap-2">
                  <select
                    value={newMemberId}
                    onChange={(e) => setNewMemberId(Number(e.target.value))}
                    className="flex-1 rounded-lg border border-line bg-surface px-3 py-1.5 text-xs text-foreground"
                  >
                    <option value={0}>Pilih anggota untuk ditambahkan...</option>
                    {candidateMembers.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={pending || !newMemberId}
                    onClick={() => void addMember()}
                    className="rounded-lg bg-brand px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-deep disabled:opacity-50"
                  >
                    Tambah
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmRemove)}
        title="Hapus Anggota Tim?"
        message={`Apakah Anda yakin ingin menghapus ${confirmRemove?.name ?? "anggota"} dari penugasan ini?`}
        pending={pending}
        onCancel={() => setConfirmRemove(null)}
        onConfirm={() => {
          if (confirmRemove) void removeMember(confirmRemove.id);
        }}
      />
    </>
  );
}
