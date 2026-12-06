import { Link, NavLink, Outlet } from "react-router-dom";
import { FolderOpen, Mic, Settings as SettingsIcon, type LucideIcon } from "lucide-react";

const items: { to: string; label: string; icon: LucideIcon }[] = [
  { to: "/dashboard", label: "Projects", icon: FolderOpen },
  { to: "/studio", label: "Record", icon: Mic },
  { to: "/settings", label: "Settings", icon: SettingsIcon }
];

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 font-display text-lg font-bold tracking-tight ${className}`}>
      <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true" className="text-tide">
        {[3, 8, 13, 18].map((x, i) => (
          <rect key={x} x={x - 1.25} y={11 - [3, 8, 5, 2][i]} width="2.5" height={[6, 16, 10, 4][i]} rx="1.25" fill="currentColor" />
        ))}
      </svg>
      ZionWave
    </span>
  );
}

export function SkipLink() {
  return (
    <a
      href="#main"
      className="sr-only rounded-control bg-tide px-4 py-2 font-semibold text-on-tide focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50"
    >
      Skip to content
    </a>
  );
}

function DesktopNav() {
  return (
    <nav aria-label="Main" className="hidden md:block">
      <ul className="flex items-center gap-1">
        {items.map(({ to, label, icon: Icon }) => (
          <li key={to}>
            <NavLink
              to={to}
              className={({ isActive }) =>
                `relative inline-flex min-h-[44px] items-center gap-2 rounded-control px-4 font-semibold no-underline transition-colors ${
                  isActive ? "bg-tide-wash text-tide" : "text-soft hover:bg-mist hover:text-ink"
                }`
              }
            >
              <Icon size={18} aria-hidden="true" />
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function MobileTabBar() {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <ul className="grid h-tabbar grid-cols-3">
        {items.map(({ to, label, icon: Icon }) => (
          <li key={to} className="flex">
            <NavLink
              to={to}
              className={({ isActive }) =>
                `relative flex flex-1 flex-col items-center justify-center gap-1 text-sm font-semibold no-underline ${
                  isActive ? "text-tide" : "text-soft"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    aria-hidden="true"
                    className={`absolute top-0 h-[3px] w-10 rounded-b-full ${isActive ? "bg-tide" : "bg-transparent"}`}
                  />
                  <Icon size={22} aria-hidden="true" strokeWidth={isActive ? 2.4 : 1.8} />
                  {label}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function AppShell() {
  return (
    <div className="flex min-h-dvh flex-col">
      <SkipLink />
      <header className="sticky top-0 z-30 border-b border-line bg-surface">
        <div className="wrap flex h-14 items-center justify-between gap-4 md:h-16">
          <Link to="/" className="inline-flex min-h-[44px] items-center rounded-control text-ink no-underline" aria-label="ZionWave home">
            <Wordmark />
          </Link>
          <DesktopNav />
        </div>
      </header>
      <main
        id="main"
        tabIndex={-1}
        className="wrap flex-1 pb-[calc(theme(spacing.tabbar)+env(safe-area-inset-bottom)+32px)] pt-6 outline-none md:pb-16 md:pt-10"
      >
        <Outlet />
      </main>
      <MobileTabBar />
    </div>
  );
}
