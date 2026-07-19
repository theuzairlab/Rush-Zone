'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, setAccessToken } from '@/lib/api/client';
import {
  isAdminAuthenticated,
  clearAdminSession,
} from '@/lib/auth/admin-session';
import { AdminSidebar } from '@/components/admin/layout/sidebar';
import { AdminTopbar } from '@/components/admin/layout/topbar';

export function AdminShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      if (!isAdminAuthenticated()) {
        clearAdminSession();
        router.replace('/admin/login');
        return;
      }

      try {
        const me = await api.me();
        if (
          me.role !== 'superadmin' &&
          me.role !== 'support' &&
          me.role !== 'admin'
        ) {
          throw new Error('Not an admin');
        }
        if (!cancelled) setReady(true);
      } catch {
        clearAdminSession();
        setAccessToken(null);
        if (!cancelled) router.replace('/admin/login');
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [router]);

  if (!ready) {
    return (
      <div className="flex h-screen items-center justify-center bg-[var(--bg)]">
        <div className="text-sm font-semibold text-[var(--text-3)]">Verifying session…</div>
      </div>
    );
  }

  return (
    <div className="admin-layout">
      <AdminSidebar />
      <div className="admin-main">
        <AdminTopbar />
        <div className="admin-page-content">{children}</div>
      </div>
    </div>
  );
}
