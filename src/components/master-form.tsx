"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

export default function MasterForm({ kind }: { kind: "division" | "type" }) {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const endpoint = kind === "division" ? "/api/divisions" : "/api/assignment-types";
  const label = kind === "division" ? "divisi" : "jenis penugasan";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: value }),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => null);
      setError(body?.error?.message ?? "Gagal menyimpan");
      return;
    }
    setValue("");
    startTransition(() => router.refresh());
  }

  return (
    <form onSubmit={submit} className="flex flex-wrap items-center gap-2">
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={"Nama " + label + " baru"}
        minLength={2}
        maxLength={100}
        required
        className="flex-1 rounded-md border border-neutral-300 px-3 py-2 text-sm"
      />
      <button type="submit" disabled={pending} className="rounded-md bg-neutral-900 px-3 py-2 text-sm text-white disabled:opacity-50">
        Tambah
      </button>
      {error && <span className="w-full text-xs text-red-600">{error}</span>}
    </form>
  );
}
