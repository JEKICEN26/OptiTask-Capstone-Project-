"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard" },
  { href: "/assignments", label: "Penugasan" },
  { href: "/master", label: "Data Referensi" },
] as const;

export function AppNav() {
  const pathname = usePathname();

  return (
    <>
      {/* Mobile top bar */}
      <header className="sticky top-0 z-20 flex h-[60px] items-center justify-between border-b border-line bg-surface px-4 md:hidden">
        <Link href="/" className="flex items-center gap-2.5 text-sm font-bold tracking-tight text-foreground">
          <span aria-hidden className="grid h-7 w-7 place-items-center rounded-lg bg-brand shadow-xs">
            <span className="h-2.5 w-2.5 rounded-[2px] bg-white" />
          </span>
          <span>OptiTask</span>
        </Link>
        <nav className="flex items-center gap-3">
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
        </nav>
      </header>

      {/* Desktop Modern SaaS Sidebar */}
      <aside className="hidden w-60 shrink-0 flex-col border-r border-line bg-surface md:sticky md:top-0 md:flex md:h-screen">
        <div className="flex items-center gap-2.5 border-b border-line px-5 py-4">
          <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center rounded-[9px] bg-brand shadow-xs">
            <span className="h-2.5 w-2.5 rounded-[2px] bg-white" />
          </span>
          <div>
            <Link href="/" className="block text-[15px] font-bold leading-tight tracking-tight text-foreground">
              OptiTask
            </Link>
            <span className="block text-[10px] text-muted">IT Assignment Hub</span>
          </div>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4">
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
                  <span aria-hidden className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r bg-brand" />
                )}
                <span
                  aria-hidden
                  className={
                    active
                      ? "h-2 w-2 rounded-[3px] bg-brand"
                      : "h-2 w-2 rounded-[3px] bg-faint/50"
                  }
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-line p-3">
          <div className="rounded-[10px] border border-line bg-canvas px-3 py-2.5 text-[11px] text-muted">
            <div className="font-semibold text-ink-2">OptiTask Capstone</div>
            <div className="mt-0.5 text-[10px] text-faint">100% Data Sintetis</div>
          </div>
        </div>
      </aside>
    </>
  );
}
