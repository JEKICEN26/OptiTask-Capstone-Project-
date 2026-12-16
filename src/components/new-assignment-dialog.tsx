"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "./icons";

interface Option {
  id: number;
  name: string;
}

export default function NewAssignmentDialog({
  divisions,
  types,
  users,
  defaultDivisionId,
}: {
  divisions: Option[];
  types: Option[];
  users: Option[];
  defaultDivisionId: number;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [picId, setPicId] = useState<number>(users[0]?.id ?? 0);
  const [members, setMembers] = useState<number[]>([]);

  const selectedMembers = users.filter((u) => members.includes(u.id));
  const availableMembers = users.filter((u) => u.id !== picId && !members.includes(u.id));

  async function onSubmit(formData: FormData) {
    setError(null);
    setFields({});
    const payload = {
      title: String(formData.get("title") ?? ""),
      division_id: Number(formData.get("division_id")),
      pic_id: Number(formData.get("pic_id")),
      type_id: Number(formData.get("type_id")),
      deadline: String(formData.get("deadline") ?? ""),
      notes: String(formData.get("notes") ?? "") || null,
      member_ids: members,
    };

    const res = await fetch("/api/assignments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const body = await res.json().catch(() => null);
    if (!res.ok) {
      setError(body?.error?.message ?? "Gagal menyimpan");
      setFields(body?.error?.fields ?? {});
      return;
    }

    setOpen(false);
    setMembers([]);
    const newId = body?.data?.id;
    startTransition(() => {
      if (newId) router.push(`/assignments?selected=${newId}`);
      router.refresh();
    });
  }

  const inputClass =
    "mt-1 w-full rounded-lg border border-line bg-surface px-3 py-2 text-[13px] text-foreground focus:outline-2 focus:-outline-offset-1 focus:outline-brand";

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-4 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-brand-deep"
      >
        <Icon name="plus" className="h-4 w-4" />
        <span>Penugasan baru</span>
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-foreground/40 p-4 sm:items-center">
          <div className="w-full max-w-[700px] rounded-[14px] bg-surface p-6 shadow-xl">
            <div>
              <h2 className="text-[19px] font-semibold tracking-tight text-foreground">
                Penugasan baru
              </h2>
              <p className="mt-0.5 text-xs text-muted">Kode ASG dibuat otomatis saat disimpan.</p>
            </div>

            <form action={onSubmit} className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="sm:col-span-2">
                <span className="text-[11px] font-semibold text-foreground">Judul</span>
                <input name="title" required minLength={5} maxLength={150} className={inputClass} />
                {fields.title && (
                  <span className="mt-1 block text-xs text-status-can">{fields.title}</span>
                )}
              </label>

              <label>
                <span className="text-[11px] font-semibold text-foreground">Divisi</span>
                <select name="division_id" defaultValue={defaultDivisionId} className={inputClass}>
                  {divisions.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                <span className="text-[11px] font-semibold text-foreground">Jenis Penugasan</span>
                <select name="type_id" className={inputClass}>
                  {types.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                <span className="text-[11px] font-semibold text-foreground">PIC utama</span>
                <select
                  name="pic_id"
                  value={picId}
                  onChange={(e) => {
                    const nextPic = Number(e.target.value);
                    setPicId(nextPic);
                    setMembers((prev) => prev.filter((id) => id !== nextPic));
                  }}
                  className={inputClass}
                >
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name}
                    </option>
                  ))}
                </select>
                {fields.pic_id && (
                  <span className="mt-1 block text-xs text-status-can">{fields.pic_id}</span>
                )}
              </label>

              <label>
                <span className="text-[11px] font-semibold text-foreground">Tenggat</span>
                <input type="date" name="deadline" required className={inputClass} />
                {fields.deadline && (
                  <span className="mt-1 block text-xs text-status-can">{fields.deadline}</span>
                )}
              </label>

              <div className="sm:col-span-2">
                <span className="block text-[11px] font-semibold text-foreground">
                  Anggota tim (opsional)
                </span>
                <div className="mt-1 space-y-2 rounded-lg border border-line bg-surface p-2.5">
                  <div className="flex flex-wrap gap-1.5">
                    {selectedMembers.map((u) => (
                      <span
                        key={u.id}
                        className="inline-flex items-center gap-1.5 rounded-full border border-brand-soft bg-brand-tint px-2.5 py-0.5 text-xs font-medium text-brand-deep"
                      >
                        {u.name}
                        <button
                          type="button"
                          onClick={() => setMembers((prev) => prev.filter((id) => id !== u.id))}
                          className="text-brand-deep/70 hover:text-status-can"
                          aria-label={`Hapus ${u.name}`}
                        >
                          ×
                        </button>
                      </span>
                    ))}
                    {selectedMembers.length === 0 && (
                      <span className="px-1 text-xs text-faint">Belum ada anggota dipilih.</span>
                    )}
                  </div>
                  {availableMembers.length > 0 && (
                    <select
                      value=""
                      aria-label="Tambah anggota tim"
                      onChange={(e) => {
                        const id = Number(e.target.value);
                        if (id) setMembers((prev) => [...prev, id]);
                      }}
                      className="w-full rounded-md border border-line bg-canvas px-2.5 py-1.5 text-xs text-foreground focus:outline-2 focus:outline-brand"
                    >
                      <option value="">+ Pilih anggota untuk ditambahkan...</option>
                      {availableMembers.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.name}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
                {fields.member_ids && (
                  <span className="mt-1 block text-xs text-status-can">{fields.member_ids}</span>
                )}
              </div>

              <label className="sm:col-span-2">
                <span className="text-[11px] font-semibold text-foreground">Catatan</span>
                <textarea name="notes" rows={2} maxLength={1000} className={inputClass} />
              </label>

              {error && <p className="sm:col-span-2 text-sm text-status-can">{error}</p>}

              <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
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
                  className="rounded-lg bg-brand px-4 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-brand-deep disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {pending ? "Menyimpan..." : "Simpan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
