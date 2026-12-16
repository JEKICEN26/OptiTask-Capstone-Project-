import { connection } from "next/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { getDashboardData } from "@/lib/dashboard";
import { Icon, type IconName } from "@/components/icons";

export const metadata = { title: "Dashboard — OptiTask" };
export const instant = false;

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await connection();
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const sp = await searchParams;
  const divisionId =
    typeof sp.division_id === "string" && Number(sp.division_id) > 0 && user.role !== "PIC"
      ? Number(sp.division_id)
      : undefined;

  const [dash, divisions] = await Promise.all([
    getDashboardData(user, 6, divisionId),
    user.role !== "PIC"
      ? prisma.division.findMany({
          where: { is_active: true },
          orderBy: { name: "asc" },
          select: { id: true, name: true },
        })
      : Promise.resolve([]),
  ]);

  const { kpis, monthlyTrend, statusDistribution, picWorkload, divisionOverdue } = dash;
  const maxTrend = Math.max(1, ...monthlyTrend.map((m) => m.completed));
  const maxStatus = Math.max(1, ...statusDistribution.map((s) => s.count));
  const maxPic = Math.max(1, ...picWorkload.map((p) => p.count));
  const maxDivOverdue = Math.max(1, ...divisionOverdue.map((d) => d.count));

  const cards: {
    label: string;
    value: number;
    sub: string;
    color: string;
    icon: IconName;
    href: string;
  }[] = [
    {
      label: "TOTAL AKTIF",
      value: kpis.totalActive,
      sub: "Semua penugasan aktif",
      color: "var(--brand)",
      icon: "list",
      href: "/assignments",
    },
    {
      label: "DIKERJAKAN",
      value: kpis.inProgress,
      sub: kpis.totalActive
        ? `${Math.round((kpis.inProgress / kpis.totalActive) * 100)}% dari aktif`
        : "0% dari aktif",
      color: "var(--status-ipr)",
      icon: "clock",
      href: "/assignments?status=IPR",
    },
    {
      label: "TERLAMBAT",
      value: kpis.overdue,
      sub: `Overdue rate ${kpis.overdueRate}%`,
      color: "var(--status-can)",
      icon: "alert",
      href: "/assignments?overdue=true",
    },
    {
      label: "MENUNGGU VERIFIKASI",
      value: kpis.waitingVerification,
      sub: "Perlu pengesahan",
      color: "var(--status-vrf)",
      icon: "check",
      href: "/assignments?status=VRF",
    },
    {
      label: "SELESAI BULAN INI",
      value: kpis.doneThisMonth,
      sub: `Avg cycle ${kpis.avgCycleDays} hari`,
      color: "var(--status-don)",
      icon: "check",
      href: "/assignments?status=DON",
    },
  ];

  return (
    <main className="mx-auto w-full max-w-[1500px] px-5 py-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[23px] font-bold tracking-tight text-foreground">Dashboard</h1>
          <p className="mt-0.5 text-[13px] text-muted">
            Ringkasan KPI &amp; beban kerja · masuk sebagai{" "}
            <span className="font-medium text-ink-2">{user.name}</span> ({user.role})
          </p>
        </div>

        {user.role !== "PIC" && divisions.length > 0 && (
          <form method="get" className="flex items-center gap-2">
            <select
              name="division_id"
              defaultValue={divisionId ?? ""}
              className="rounded-lg border border-line bg-surface px-3 py-2 text-[13px] text-foreground"
            >
              <option value="">Semua divisi</option>
              {divisions.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="rounded-lg bg-brand px-3.5 py-2 text-[13px] font-semibold text-white hover:bg-brand-deep"
            >
              Filter
            </button>
          </form>
        )}
      </div>

      {/* 5 Kartu KPI (FR-29, FR-30 Drill-down) */}
      <dl className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {cards.map((c) => (
          <Link
            key={c.label}
            href={c.href}
            className="block rounded-xl border border-line border-t-4 bg-surface px-4 py-3.5 shadow-xs transition-colors hover:bg-hover"
            style={{ borderTopColor: c.color }}
          >
            <div className="flex items-start justify-between gap-2">
              <dt className="text-[10px] font-bold uppercase tracking-wider text-muted">
                {c.label}
              </dt>
              <span
                className="grid h-7 w-7 place-items-center rounded-lg border border-line bg-canvas"
                style={{ color: c.color }}
              >
                <Icon name={c.icon} className="h-3.5 w-3.5" />
              </span>
            </div>
            <dd className="mt-1 text-3xl font-bold tabular-nums leading-tight text-foreground">
              {c.value}
            </dd>
            <span className="mt-1 block text-[11px] font-semibold" style={{ color: c.color }}>
              {c.sub}
            </span>
          </Link>
        ))}
      </dl>

      {/* Baris Chart 1: Tren Bulanan + Distribusi Status */}
      <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-[1.5fr_1fr]">
        <section className="rounded-xl border border-line bg-surface p-5 shadow-xs">
          <h2 className="text-sm font-bold text-foreground">Tren Penyelesaian Bulanan</h2>
          <p className="mt-0.5 text-xs text-muted">
            Throughput penugasan masuk DON per bulan (Asia/Jakarta)
          </p>
          <div className="mt-6 flex h-44 items-end gap-4">
            {monthlyTrend.map((m) => {
              const pct = Math.max(8, Math.round((m.completed / maxTrend) * 100));
              return (
                <div key={m.period} className="flex flex-1 flex-col items-center gap-1.5">
                  <span className="text-xs font-semibold tabular-nums text-ink-2">
                    {m.completed}
                  </span>
                  <div className="flex h-32 w-full items-end">
                    <div
                      className="w-full rounded-t-md bg-brand transition-all"
                      style={{ height: `${m.completed === 0 ? 4 : pct}%` }}
                    />
                  </div>
                  <span className="text-[11px] text-muted">{m.label}</span>
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-xl border border-line bg-surface p-5 shadow-xs">
          <h2 className="text-sm font-bold text-foreground">Distribusi Status Penugasan</h2>
          <p className="mt-0.5 text-xs text-muted">Komposisi 9 status tetap</p>
          <ul className="mt-4 space-y-2.5">
            {statusDistribution.map((s) => (
              <li key={s.code} className="flex items-center gap-2.5 text-xs">
                <span className="w-9 font-mono font-bold text-ink-2">{s.code}</span>
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-hover">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${s.count === 0 ? 0 : Math.max(4, Math.round((s.count / maxStatus) * 100))}%`,
                      backgroundColor: s.color,
                    }}
                  />
                </div>
                <span className="w-7 text-right tabular-nums text-muted">{s.count}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Baris Chart 2: Beban PIC + Terlambat per Divisi */}
      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="rounded-xl border border-line bg-surface p-5 shadow-xs">
          <h2 className="text-sm font-bold text-foreground">Beban Kerja per PIC</h2>
          <p className="mt-0.5 text-xs text-muted">
            Aktivitas aktif yang belum selesai (bukan DON/CAN)
          </p>
          <ul className="mt-4 space-y-3">
            {picWorkload.map((p) => (
              <li key={p.name} className="flex items-center gap-3 text-xs">
                <span className="w-36 truncate font-medium text-ink-2">{p.name}</span>
                <div className="h-3 flex-1 overflow-hidden rounded-full bg-hover">
                  <div
                    className="h-full rounded-full bg-brand/80"
                    style={{ width: `${Math.max(6, Math.round((p.count / maxPic) * 100))}%` }}
                  />
                </div>
                <span className="w-12 text-right tabular-nums text-muted">{p.count} akt</span>
              </li>
            ))}
            {picWorkload.length === 0 && (
              <li className="text-xs text-muted">Tidak ada aktivitas terbuka.</li>
            )}
          </ul>
        </section>

        <section className="rounded-xl border border-line bg-surface p-5 shadow-xs">
          <h2 className="text-sm font-bold text-foreground">Terlambat per Divisi</h2>
          <p className="mt-0.5 text-xs text-muted">Penugasan melewati tenggat dan belum selesai</p>
          <ul className="mt-4 space-y-3">
            {divisionOverdue.map((d) => (
              <li key={d.name} className="flex items-center gap-3 text-xs">
                <span className="w-40 truncate font-medium text-ink-2">{d.name}</span>
                <div className="h-3 flex-1 overflow-hidden rounded-full bg-hover">
                  <div
                    className="h-full rounded-full bg-status-can"
                    style={{
                      width: `${Math.max(6, Math.round((d.count / maxDivOverdue) * 100))}%`,
                    }}
                  />
                </div>
                <span className="w-8 text-right font-bold tabular-nums text-status-can">
                  {d.count}
                </span>
              </li>
            ))}
            {divisionOverdue.length === 0 && (
              <li className="text-xs text-muted">Tidak ada penugasan terlambat saat ini.</li>
            )}
          </ul>
        </section>
      </div>
    </main>
  );
}
