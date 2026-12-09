"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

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
  const [members, setMembers] = useState<number[]>([]);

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

    if (!res.ok) {
      const body = await res.json().catch(() => null);
      setError(body?.error?.message ?? "Gagal menyimpan");
      setFields(body?.error?.fields ?? {});
      return;
    }

    setOpen(false);
    setMembers([]);
    startTransition(() => router.refresh());
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-md bg-neutral-900 px-3 py-2 text-sm font-medium text-white hover:bg-neutral-700"
      >
        Penugasan baru
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4 sm:items-center">
          <div className="w-full max-w-2xl rounded-lg bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between">
              <h2 className="text-lg font-semibold">Penugasan baru</h2>
              <button type="button" onClick={() => setOpen(false)} className="text-sm text-neutral-500 hover:text-neutral-800">
                Tutup
              </button>
            </div>

            <form action={onSubmit} className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="sm:col-span-2">
                <span className="text-sm font-medium">Judul</span>
                <input name="title" required minLength={5} maxLength={150} className="mt-1 w-full rounded-md border border-neutral-300 px-3 py-2 text-sm" />
                {fields.title && <span className="text-xs text-red-600">{fields.title}</span>}
              </label>

              <label>
                <span className="text-sm font-medium">Divisi</span>
                <select name="division_id" defaultValue={defaultDivisionId} className="mt-1 w-full rounded-md border border-neutral-300 px-3 py-2 text-sm">
                  {divisions.map((d) => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </label>

              <label>
                <span className="text-sm font-medium">Jenis</span>
                <select name="type_id" className="mt-1 w-full rounded-md border border-neutral-300 px-3 py-2 text-sm">
                  {types.map((t) => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </label>

              <label>
                <span className="text-sm font-medium">PIC utama</span>
                <select name="pic_id" className="mt-1 w-full rounded-md border border-neutral-300 px-3 py-2 text-sm">
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>{u.name}</option>
                  ))}
                </select>
                {fields.pic_id && <span className="text-xs text-red-600">{fields.pic_id}</span>}
              </label>

              <label>
                <span className="text-sm font-medium">Tenggat</span>
                <input type="date" name="deadline" required className="mt-1 w-full rounded-md border border-neutral-300 px-3 py-2 text-sm" />
                {fields.deadline && <span className="text-xs text-red-600">{fields.deadline}</span>}
              </label>

              <label className="sm:col-span-2">
                <span className="text-sm font-medium">Anggota (opsional)</span>
                <select
                  multiple
                  value={members.map(String)}
                  onChange={(e) => setMembers(Array.from(e.target.selectedOptions).map((o) => Number(o.value)))}
                  className="mt-1 h-24 w-full rounded-md border border-neutral-300 px-3 py-2 text-sm"
                >
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>{u.name}</option>
                  ))}
                </select>
                <span className="text-xs text-neutral-500">Tahan Ctrl untuk memilih lebih dari satu.</span>
              </label>

              <label className="sm:col-span-2">
                <span className="text-sm font-medium">Catatan</span>
                <textarea name="notes" rows={2} maxLength={1000} className="mt-1 w-full rounded-md border border-neutral-300 px-3 py-2 text-sm" />
              </label>

              {error && <p className="sm:col-span-2 text-sm text-red-600">{error}</p>}

              <div className="sm:col-span-2 flex justify-end gap-2">
                <button type="button" onClick={() => setOpen(false)} className="rounded-md border border-neutral-300 px-3 py-2 text-sm">
                  Batal
                </button>
                <button type="submit" disabled={pending} className="rounded-md bg-neutral-900 px-3 py-2 text-sm font-medium text-white disabled:opacity-50">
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
