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
        className="flex-1 rounded-lg border border-line bg-surface px-3 py-2 text-[13px] text-foreground placeholder:text-faint focus:outline-2 focus:-outline-offset-1 focus:outline-brand"
      />
      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-brand px-4 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-brand-deep disabled:cursor-not-allowed disabled:opacity-50"
      >
        Tambah
      </button>
      {error && <span className="w-full text-xs text-status-can">{error}</span>}
    </form>
  );
}
