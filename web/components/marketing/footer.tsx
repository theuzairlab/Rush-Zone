export function MarketingFooter() {
  return (
    <footer className="border-t border-[var(--border)] px-6 py-12">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 md:flex-row">
        <span className="font-brand text-xs font-bold tracking-widest">
          RUSH<span className="text-[var(--spark)]">ZONE</span>
        </span>
        <p className="text-sm text-[var(--text-3)]">
          © {new Date().getFullYear()} Rush Zone Esports. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
