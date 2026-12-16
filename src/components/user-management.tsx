"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { UserRole } from "@prisma/client";
import { ConfirmDialog } from "./confirm-dialog";

export interface MasterUserRow {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  is_active: boolean;
  division: { name: string };
}

export default function UserManagement({
  users,
  divisions,
  isAdmin,
}: {
  users: MasterUserRow[];
  divisions: { id: number; name: string }[];
  isAdmin: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("PIC");
  const [divisionId, setDivisionId] = useState<number>(divisions[0]?.id ?? 0);
  const [confirmUser, setConfirmUser] = useState<MasterUserRow | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function createUser(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const res = await fetch("/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password, role, division_id: divisionId }),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => null);
      setError(body?.error?.message ?? "Gagal menambah pengguna");
      return;
    }
    setName("");
    setEmail("");
    setPassword("");
    setShowAdd(false);
    setConfirmUser(null);
    startTransition(() => router.refresh());
  }

  async function toggleActive(u: MasterUserRow) {
    setError(null);
    const res = await fetch(`/api/users/${u.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_active: !u.is_active }),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => null);
      setError(body?.error?.message ?? "Gagal memperbarui pengguna");
      return;
    }
    setConfirmUser(null);
    startTransition(() => router.refresh());
  }

  return (
    <section className="overflow-hidden rounded-[10px] border border-line bg-surface lg:col-span-2">
      <div className="flex items-center justify-between border-b border-line bg-hover px-4 py-2.5">
        <h2 className="text-[11px] font-bold uppercase tracking-wider text-muted">
          Pengguna ({users.length})
        </h2>
        {isAdmin && (
          <button
            type="button"
            onClick={() => setShowAdd((v) => !v)}
            className="text-xs font-semibold text-brand hover:underline"
          >
            {showAdd ? "Tutup" : "+ Tambah Pengguna"}
          </button>
        )}
      </div>

      {error && (
        <div className="border-b border-line bg-red-50 px-4 py-2 text-xs text-status-can">
          {error}
        </div>
      )}

      {showAdd && isAdmin && (
        <form
          onSubmit={createUser}
          className="grid grid-cols-1 gap-2 border-b border-line bg-canvas p-4 sm:grid-cols-6"
        >
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nama lengkap"
            required
            minLength={3}
            className="rounded-lg border border-line bg-surface px-3 py-1.5 text-xs"
          />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="email@example.com"
            required
            className="rounded-lg border border-line bg-surface px-3 py-1.5 text-xs"
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Kata sandi (min 8)"
            required
            minLength={8}
            className="rounded-lg border border-line bg-surface px-3 py-1.5 text-xs"
          />
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as UserRole)}
            className="rounded-lg border border-line bg-surface px-3 py-1.5 text-xs"
          >
            <option value="PIC">PIC</option>
            <option value="MANAGER">MANAGER</option>
            <option value="ADMIN">ADMIN</option>
          </select>
          <select
            value={divisionId}
            onChange={(e) => setDivisionId(Number(e.target.value))}
            className="rounded-lg border border-line bg-surface px-3 py-1.5 text-xs"
          >
            {divisions.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
          <button
            type="submit"
            disabled={pending}
            className="rounded-lg bg-brand px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-deep disabled:opacity-50"
          >
            Simpan
          </button>
        </form>
      )}

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-[13px]">
          <thead className="bg-hover text-left text-[10px] font-bold uppercase tracking-wider text-muted">
            <tr>
              <th className="px-4 py-2.5">Nama</th>
              <th className="px-4 py-2.5">E-mail</th>
              <th className="px-4 py-2.5">Peran</th>
              <th className="px-4 py-2.5">Divisi</th>
              <th className="px-4 py-2.5">Status</th>
              {isAdmin && <th className="px-4 py-2.5 text-right">Aksi</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-hover">
                <td className="px-4 py-2.5 font-medium text-foreground">{u.name}</td>
                <td className="px-4 py-2.5 font-mono text-xs text-ink-2">{u.email}</td>
                <td className="px-4 py-2.5">
                  <span className="rounded-full border border-line bg-canvas px-2 py-0.5 text-[11px] font-semibold text-ink-2">
                    {u.role}
                  </span>
                </td>
                <td className="px-4 py-2.5 text-ink-2">{u.division.name}</td>
                <td className="px-4 py-2.5">
                  <span
                    className={
                      u.is_active ? "text-xs font-semibold text-status-don" : "text-xs text-faint"
                    }
                  >
                    {u.is_active ? "Aktif" : "Nonaktif"}
                  </span>
                </td>
                {isAdmin && (
                  <td className="px-4 py-2.5 text-right">
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() => setConfirmUser(u)}
                      className="text-xs font-medium text-muted hover:text-foreground disabled:opacity-50"
                    >
                      {u.is_active ? "Nonaktifkan" : "Aktifkan"}
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ConfirmDialog
        open={Boolean(confirmUser)}
        title={confirmUser?.is_active ? "Nonaktifkan Pengguna?" : "Aktifkan Kembali Pengguna?"}
        message={
          confirmUser?.is_active
            ? `Pengguna ${confirmUser.name} tidak akan bisa masuk atau dipilih sebagai PIC selama dinonaktifkan.`
            : `Pengguna ${confirmUser?.name ?? ""} akan diaktifkan kembali.`
        }
        danger={Boolean(confirmUser?.is_active)}
        pending={pending}
        onCancel={() => setConfirmUser(null)}
        onConfirm={() => {
          if (confirmUser) void toggleActive(confirmUser);
        }}
      />
    </section>
  );
}
