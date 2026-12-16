"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Icon, type IconName } from "./icons";
import { QuickSearch } from "./quick-search";

const NAV_ITEMS: { href: string; label: string; icon: IconName }[] = [
  { href: "/", label: "Dashboard", icon: "dash" },
  { href: "/assignments", label: "Penugasan", icon: "list" },
  { href: "/master", label: "Data Referensi", icon: "db" },
];

interface SessionUser {
  id: number;
  name: string;
  role: string;
  division: { name: string };
}

export function AppNav() {
  const pathname = usePathname();
  const router = useRouter();
  const [me, setMe] = useState<SessionUser | null>(null);

  useEffect(() => {
    if (pathname === "/login") return;
    let active = true;
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((body) => {
        if (active && body?.data) setMe(body.data);
      })
      .catch(() => null);
    return () => {
      active = false;
    };
  }, [pathname]);

  if (pathname === "/login") return null;

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setMe(null);
    router.push("/login");
    router.refresh();
  }

  const initials = me
    ? me.name
        .split(" ")
        .slice(0, 2)
        .map((w) => w[0])
        .join("")
        .toUpperCase()
    : "OT";

  return (
    <>
      {/* Mobile top bar */}
      <header className="sticky top-0 z-20 flex h-[60px] items-center justify-between border-b border-line bg-surface px-4 md:hidden">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-sm font-bold tracking-tight text-foreground"
        >
          <span
            aria-hidden
            className="grid h-7 w-7 place-items-center rounded-lg bg-brand shadow-xs"
          >
            <span className="h-2.5 w-2.5 rounded-[2px] bg-white" />
          </span>
          <span>OptiTask</span>
        </Link>
        <nav className="flex items-center gap-2">
          {NAV_ITEMS.map((item) => {
            const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={
                  active
                    ? "rounded-lg bg-brand-tint px-2.5 py-1.5 text-xs font-semibold text-brand"
                    : "rounded-lg px-2.5 py-1.5 text-xs text-muted hover:bg-hover hover:text-foreground"
                }
              >
                {item.label}
              </Link>
            );
          })}
          {me && (
            <button
              type="button"
              onClick={() => void logout()}
              className="rounded-lg px-2 py-1.5 text-xs font-medium text-muted hover:bg-hover hover:text-status-can"
            >
              Keluar
            </button>
          )}
        </nav>
      </header>

      {/* Desktop Modern SaaS Sidebar */}
      <aside className="hidden w-60 shrink-0 flex-col border-r border-line bg-surface md:sticky md:top-0 md:flex md:h-screen">
        <div className="flex items-center gap-2.5 border-b border-line px-5 py-4">
          <span
            aria-hidden
            className="grid h-8 w-8 shrink-0 place-items-center rounded-[9px] bg-brand text-white shadow-xs"
          >
            <Icon name="layers" className="h-[18px] w-[18px]" />
          </span>
          <div>
            <Link
              href="/"
              className="block text-[15px] font-bold leading-tight tracking-tight text-foreground"
            >
              OptiTask
            </Link>
            <span className="block text-[10px] text-muted">IT Assignment Hub</span>
          </div>
        </div>

        <div className="px-3 pt-3">
          <QuickSearch />
        </div>

        <nav className="flex-1 space-y-1 px-3 py-3">
          <div className="px-2 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-faint">
            Menu Utama
          </div>
          {NAV_ITEMS.map((item) => {
            const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={
                  active
                    ? "relative flex items-center gap-2.5 rounded-lg bg-brand-tint px-3 py-2 text-[13px] font-semibold text-brand"
                    : "flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] text-ink-2 transition-colors hover:bg-hover hover:text-foreground"
                }
              >
                {active && (
                  <span
                    aria-hidden
                    className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r bg-brand"
                  />
                )}
                <Icon
                  name={item.icon}
                  className={active ? "h-4 w-4 text-brand" : "h-4 w-4 text-muted"}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-line p-3">
          <div className="flex items-center gap-2.5 rounded-[10px] border border-line bg-canvas px-3 py-2.5">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-soft text-[11px] font-bold text-brand-deep">
              {initials}
            </span>
            <div className="min-w-0 flex-1">
              <div className="truncate text-xs font-semibold text-foreground">
                {me ? me.name : "Memuat..."}
              </div>
              <div className="truncate text-[10px] text-muted">
                {me ? `${me.role} · ${me.division.name}` : "Sesi aktif"}
              </div>
            </div>
            {me && (
              <button
                type="button"
                title="Keluar"
                onClick={() => void logout()}
                className="rounded-md p-1 text-muted transition-colors hover:bg-hover hover:text-status-can"
              >
                <Icon name="logout" className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
