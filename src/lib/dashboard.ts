import type { StatusCode } from "@prisma/client";
import { prisma } from "./prisma";
import { readScope } from "./scope";
import type { CurrentUser } from "./session";
import { STATUSES, isOverdue } from "./status";

function jakartaYearMonth(d: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
  }).format(d);
}

function jakartaDate(d: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
}

function recentMonths(count: number): { key: string; label: string }[] {
  const now = new Date();
  const list: { key: string; label: string }[] = [];
  const monthFmt = new Intl.DateTimeFormat("id-ID", { month: "short", timeZone: "Asia/Jakarta" });
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 15));
    list.push({ key: jakartaYearMonth(d), label: monthFmt.format(d) });
  }
  return list;
}

export async function getDashboardData(user: CurrentUser, months = 6, divisionId?: number) {
  const scope = readScope(user);
  const currentMonth = jakartaYearMonth(new Date());

  const assignments = await prisma.assignment.findMany({
    where: {
      AND: [scope, { is_active: true }, ...(divisionId ? [{ division_id: divisionId }] : [])],
    },
    select: {
      id: true,
      status: true,
      deadline: true,
      created_at: true,
      verified_at: true,
      division: { select: { id: true, name: true } },
    },
  });

  const donIdsNeedingFallback = assignments
    .filter((a) => a.status === "DON" && !a.verified_at)
    .map((a) => a.id);

  const fallbackDonDates = new Map<number, Date>();
  if (donIdsNeedingFallback.length > 0) {
    const hist = await prisma.statusHistory.groupBy({
      by: ["entity_id"],
      where: {
        entity_type: "ASSIGNMENT",
        entity_id: { in: donIdsNeedingFallback },
        to_status: "DON",
      },
      _max: { created_at: true },
    });
    for (const h of hist) {
      if (h._max.created_at) fallbackDonDates.set(h.entity_id, h._max.created_at);
    }
  }

  let inProgress = 0;
  let overdue = 0;
  let waitingVerification = 0;
  let doneThisMonth = 0;
  let openCount = 0;
  let cycleSum = 0;
  let cycleCount = 0;

  const statusCounts = new Map<StatusCode, number>();
  const divisionOverdueMap = new Map<string, number>();
  const monthBuckets = recentMonths(months);
  const trendMap = new Map(monthBuckets.map((m) => [m.key, 0]));

  for (const a of assignments) {
    statusCounts.set(a.status, (statusCounts.get(a.status) ?? 0) + 1);
    if (a.status === "IPR") inProgress += 1;
    if (a.status === "VRF") waitingVerification += 1;
    if (a.status !== "DON" && a.status !== "CAN") openCount += 1;

    if (isOverdue(a.deadline, a.status)) {
      overdue += 1;
      divisionOverdueMap.set(a.division.name, (divisionOverdueMap.get(a.division.name) ?? 0) + 1);
    }

    if (a.status === "DON") {
      const donAt = a.verified_at ?? fallbackDonDates.get(a.id) ?? a.created_at;
      const ym = jakartaYearMonth(donAt);
      if (ym === currentMonth) doneThisMonth += 1;
      if (trendMap.has(ym)) trendMap.set(ym, (trendMap.get(ym) ?? 0) + 1);

      const startDay = new Date(jakartaDate(a.created_at));
      const endDay = new Date(jakartaDate(donAt));
      const diffDays = Math.max(
        0,
        Math.floor((endDay.getTime() - startDay.getTime()) / 86_400_000),
      );
      cycleSum += diffDays;
      cycleCount += 1;
    }
  }

  const overdueRate = openCount === 0 ? 0 : Number(((overdue / openCount) * 100).toFixed(1));
  const avgCycleDays = cycleCount === 0 ? 0 : Math.floor(cycleSum / cycleCount);

  // BR-43: beban kerja per PIC (aktivitas aktif berstatus bukan DON/CAN).
  const openActivities = await prisma.activity.findMany({
    where: {
      is_active: true,
      status: { notIn: ["DON", "CAN"] },
      assignment: { AND: [scope, { is_active: true }] },
    },
    select: { pic: { select: { id: true, name: true } } },
  });

  const picMap = new Map<string, number>();
  for (const act of openActivities) {
    picMap.set(act.pic.name, (picMap.get(act.pic.name) ?? 0) + 1);
  }
  const picWorkload = Array.from(picMap.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
    .slice(0, 6);

  const statusDistribution = STATUSES.map((s) => ({
    code: s.code,
    label: s.short,
    color: s.color,
    count: statusCounts.get(s.code) ?? 0,
  }));

  const divisionOverdue = Array.from(divisionOverdueMap.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);

  const monthlyTrend = monthBuckets.map((m) => ({
    period: m.key,
    label: m.label,
    completed: trendMap.get(m.key) ?? 0,
  }));

  return {
    kpis: {
      totalActive: assignments.length,
      inProgress,
      overdue,
      waitingVerification,
      doneThisMonth,
      overdueRate,
      avgCycleDays,
    },
    statusDistribution,
    monthlyTrend,
    picWorkload,
    divisionOverdue,
  };
}
