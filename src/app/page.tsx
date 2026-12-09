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
    <main className="mx-auto w-full max-w-3xl px-6 py-12">
      <h1 className="text-2xl font-semibold tracking-tight">OptiTask</h1>
      <p className="mt-1 text-sm text-neutral-500">
        Sistem manajemen penugasan dan pelacakan aktivitas — status Sprint 0.
      </p>

      {error || !counts ? (
        <div className="mt-8 rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-800">
          <p className="font-medium">Basis data belum tersambung.</p>
          <p className="mt-1 font-mono text-xs">{error}</p>
          <p className="mt-2">
            Jalankan <code className="rounded bg-red-100 px-1">docker compose up -d</code>, lalu{" "}
            <code className="rounded bg-red-100 px-1">npx prisma migrate dev</code> dan{" "}
            <code className="rounded bg-red-100 px-1">npx prisma db seed</code>.
          </p>
        </div>
      ) : (
        <>
          <dl className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              ["Divisi", counts.divisions],
              ["Pengguna", counts.users],
              ["Penugasan", counts.assignments],
              ["Aktivitas", counts.activities],
            ].map(([label, value]) => (
              <div key={String(label)} className="rounded-lg border border-neutral-200 p-4">
                <dt className="text-xs uppercase tracking-wide text-neutral-500">{label}</dt>
                <dd className="mt-1 text-2xl font-semibold tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>

          <h2 className="mt-10 text-sm font-medium uppercase tracking-wide text-neutral-500">
            Sebaran status penugasan
          </h2>
          <ul className="mt-3 divide-y divide-neutral-200 rounded-lg border border-neutral-200">
            {STATUSES.map((s) => {
              const n = byStatus.find((b) => b.status === s.code)?._count._all ?? 0;
              return (
                <li key={s.code} className="flex items-center gap-3 px-4 py-2 text-sm">
                  <span
                    aria-hidden
                    className="inline-block h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: s.color }}
                  />
                  <span className="w-14 font-mono text-xs text-neutral-500">{s.code}</span>
                  <span className="flex-1">{s.label}</span>
                  <span className="tabular-nums text-neutral-600">{n}</span>
                </li>
              );
            })}
          </ul>
          <p className="mt-6 text-xs text-neutral-500">
            Data sintetis dari <code>prisma/seed.ts</code>. Akun contoh: ayu@example.com / password123
          </p>
        </>
      )}
    </main>
  );
}
