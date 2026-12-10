import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { STATUSES } from "@/lib/status";

// Halaman status sementara (Sprint 0). Tujuannya membuktikan tiga hal sekaligus:
// aplikasi berjalan, Prisma tersambung, dan data seed terbaca.
// Akan diganti dashboard pada Sprint 3.
// Halaman membaca basis data; render per-request.
export const instant = false;
export default async function Home() {
  // Next 16 (cacheComponents): menandai komponen ini butuh koneksi per-request.
  await connection();

  let counts: { assignments: number; activities: number; users: number; divisions: number } | null = null;
  let byStatus: { status: string; _count: { _all: number } }[] = [];
  let error: string | null = null;

  try {
    const [assignments, activities, users, divisions, grouped] = await Promise.all([
      prisma.assignment.count(),
      prisma.activity.count(),
      prisma.user.count(),
      prisma.division.count(),
      prisma.assignment.groupBy({ by: ["status"], _count: { _all: true } }),
    ]);
    counts = { assignments, activities, users, divisions };
    byStatus = grouped;
  } catch (e) {
    error = e instanceof Error ? e.message : "Koneksi basis data gagal";
  }

  return (
    <main className="mx-auto w-full max-w-[1500px] px-5 py-6">
      <h1 className="text-[23px] font-bold tracking-tight text-foreground">Ringkasan OptiTask</h1>
      <p className="mt-0.5 text-[13px] text-muted">
        Sistem manajemen penugasan dan pelacakan aktivitas — ringkasan awal sebelum modul Dashboard Sprint 3.
      </p>

      {error || !counts ? (
        <div className="mt-6 rounded-[10px] border border-status-can/30 bg-surface p-8 text-center">
          <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full bg-red-50 text-xl font-bold text-status-can">
            !
          </div>
          <p className="text-sm font-semibold text-foreground">Basis data belum tersambung.</p>
          <p className="mt-1 font-mono text-xs text-muted">{error}</p>
          <p className="mt-3 text-xs text-ink-2">
            Jalankan <code className="rounded bg-hover px-1.5 py-0.5 font-mono">docker compose up -d</code>, lalu{" "}
            <code className="rounded bg-hover px-1.5 py-0.5 font-mono">npx prisma migrate dev</code> dan{" "}
            <code className="rounded bg-hover px-1.5 py-0.5 font-mono">npx prisma db seed</code>.
          </p>
        </div>
      ) : (
        <>
          <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ["Divisi", counts.divisions],
              ["Pengguna", counts.users],
              ["Penugasan", counts.assignments],
              ["Aktivitas", counts.activities],
            ].map(([label, value]) => (
              <div
                key={String(label)}
                className="rounded-xl border border-line border-t-4 border-t-brand bg-surface px-4 py-3.5 shadow-xs"
              >
                <dt className="text-[10px] font-bold uppercase tracking-wider text-muted">{label}</dt>
                <dd className="mt-1 text-3xl font-bold tabular-nums leading-tight text-foreground">{value}</dd>
              </div>
            ))}
          </dl>

          <section className="mt-6 rounded-[10px] border border-line bg-surface">
            <h2 className="border-b border-line bg-hover px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-muted">
              Sebaran status penugasan
            </h2>
            <ul className="divide-y divide-line">
              {STATUSES.map((s) => {
                const n = byStatus.find((b) => b.status === s.code)?._count._all ?? 0;
                return (
                  <li key={s.code} className="flex items-center gap-3 px-4 py-2.5 text-[13px] hover:bg-hover">
                    <span
                      aria-hidden
                      className="inline-block h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: s.color }}
                    />
                    <span className="w-12 font-mono text-xs font-bold text-ink-2">{s.code}</span>
                    <span className="flex-1 text-foreground">{s.label}</span>
                    <span className="tabular-nums font-semibold text-ink-2">{n}</span>
                  </li>
                );
              })}
            </ul>
          </section>
          <p className="mt-4 text-xs text-faint">
            Data sintetis dari <code className="font-mono">prisma/seed.ts</code>. Akun contoh: ayu@example.com / password123
          </p>
        </>
      )}
    </main>
  );
}
