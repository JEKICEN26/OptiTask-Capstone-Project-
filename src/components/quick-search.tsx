"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "./icons";

interface SearchHit {
  id: number;
  assignment_code: string | null;
  title: string;
  status: string;
  division: { name: string };
  pic: { name: string };
}

export function QuickSearch() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!open) return;
    const ctrl = new AbortController();
    const timer = setTimeout(() => {
      setLoading(true);
      const params = new URLSearchParams({ pageSize: "6" });
      if (q.trim()) params.set("q", q.trim());
      fetch(`/api/assignments?${params.toString()}`, { signal: ctrl.signal })
        .then((r) => (r.ok ? r.json() : null))
        .then((body) => {
          if (body?.data) setHits(body.data);
        })
        .catch(() => null)
        .finally(() => setLoading(false));
    }, 150);
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [open, q]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex w-full items-center gap-2 rounded-lg border border-line bg-canvas px-2.5 py-1.5 text-xs text-faint transition-colors hover:border-brand/40 hover:text-ink-2"
      >
        <Icon name="search" className="h-3.5 w-3.5" />
        <span className="flex-1 text-left">Cari cepat...</span>
        <kbd className="rounded border border-line bg-surface px-1.5 py-0.5 font-mono text-[10px] text-muted">
          ⌘K
        </kbd>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-foreground/40 p-4 pt-20"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-[560px] rounded-[14px] border border-line bg-surface p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5 rounded-[10px] border-2 border-brand bg-canvas px-3 py-2.5">
              <Icon name="search" className="h-4 w-4 text-brand" />
              <input
                autoFocus
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Ketik kode ASG atau judul penugasan..."
                className="flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-faint"
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded border border-line bg-surface px-1.5 py-0.5 font-mono text-[10px] font-semibold text-muted"
              >
                ESC
              </button>
            </div>

            <div className="mt-3 text-[10px] font-bold uppercase tracking-wider text-faint">
              {loading ? "Mencari..." : `Hasil Penelusuran (${hits.length})`}
            </div>

            <ul className="mt-2 max-h-72 space-y-1.5 overflow-y-auto">
              {hits.map((h) => (
                <li key={h.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      router.push(`/assignments?selected=${h.id}`);
                    }}
                    className="flex w-full items-center justify-between gap-3 rounded-[10px] border border-line bg-surface px-3.5 py-2.5 text-left transition-colors hover:border-brand-soft hover:bg-brand-tint"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="font-mono text-[11px] font-bold text-brand">
                        {h.assignment_code}
                      </div>
                      <div className="truncate text-[13px] font-semibold text-foreground">
                        {h.title}
                      </div>
                      <div className="text-[11px] text-muted">
                        {h.division.name} · {h.pic.name}
                      </div>
                    </div>
                    <span className="rounded-full border border-line bg-canvas px-2 py-0.5 font-mono text-[10px] font-bold text-ink-2">
                      {h.status}
                    </span>
                  </button>
                </li>
              ))}
              {!loading && hits.length === 0 && (
                <li className="py-6 text-center text-xs text-muted">
                  Tidak ada penugasan yang cocok.
                </li>
              )}
            </ul>
          </div>
        </div>
      )}
    </>
  );
}
