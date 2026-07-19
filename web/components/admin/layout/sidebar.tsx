"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Trophy,
  Wallet,
  LifeBuoy,
  Settings,
  Megaphone,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/admin/overview", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/tournaments", label: "Tournaments & Lobbies", icon: Trophy },
  { href: "/admin/users", label: "Users & Moderation", icon: Users },
  { href: "/admin/financials", label: "Financial Ledger", icon: Wallet },
  { href: "/admin/support", label: "Support & Disputes", icon: LifeBuoy },
  { href: "/admin/announcements", label: "Global Announcements", icon: Megaphone },
  { href: "/admin/settings", label: "Settings", icon: Settings },
] as const;


export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="admin-sidebar">
      <div className="flex items-center gap-3 border-b border-[var(--border)] p-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--spark)]">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#FFF" strokeWidth="2">
            <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
          </svg>
        </div>
        <div className="flex flex-col">
          <span className="text-lg font-black tracking-wide">RUSH ZONE</span>
          <span className="text-[11px] font-semibold uppercase text-[var(--spark)]">
            Admin Portal
          </span>
        </div>
      </div>

      <nav className="flex flex-1 flex-col gap-1 py-6">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              className={`nav-link ${isActive ? "active" : ""}`}
            >
              <Icon size={20} />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-[var(--border)] p-6 text-[11px] font-semibold uppercase tracking-wide text-[var(--text-3)]">
        Phase 1 · Production
      </div>
    </aside>
  );
}
