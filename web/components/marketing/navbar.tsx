"use client";

import Link from "next/link";
import { motion } from "framer-motion";

const NAV_LINKS = [
  { href: "#features", label: "Features" },
  { href: "#tournaments", label: "Tournaments" },
  { href: "#community", label: "Community" },
] as const;

export function MarketingNavbar() {
  return (
    <motion.header
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="sticky top-0 z-50 border-b border-[var(--border)] bg-[var(--bg)]/80 backdrop-blur-md"
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="font-brand text-sm font-bold tracking-widest text-[var(--text)]">
          RUSH<span className="text-[var(--spark)]">ZONE</span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map(({ href, label }) => (
            <a
              key={href}
              href={href}
              className="text-sm font-medium text-[var(--text-2)] transition-colors hover:text-[var(--spark)]"
            >
              {label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/admin/login"
            className="hidden text-sm font-semibold text-[var(--text-2)] hover:text-[var(--text)] sm:inline"
          >
            Admin
          </Link>
          <a
            href="#download"
            className="rounded-full bg-[var(--spark)] px-5 py-2.5 text-sm font-bold text-white transition-transform hover:scale-[1.02]"
          >
            Get the App
          </a>
        </div>
      </div>
    </motion.header>
  );
}
