'use client';

import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { Bell, ChevronDown, LogOut, Settings, User } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { api, type ApiUser, setAccessToken } from '@/lib/api/client';
import { clearAdminSession } from '@/lib/auth/admin-session';

type Notif = {
  id: string;
  title: string;
  message: string;
  isRead: boolean;
  href?: string;
};

export function AdminTopbar() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notif[]>([]);
  const [pendingDeposits, setPendingDeposits] = useState(0);
  const [me, setMe] = useState<ApiUser | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    api.me().then(setMe).catch(() => setMe(null));
  }, []);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) {
        setUserOpen(false);
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  const load = useCallback(async () => {
    try {
      const [notifs, pending] = await Promise.all([
        api.adminNotifications().catch(() => []),
        api.adminTransactions('pending').catch(() => []),
      ]);

      const depositCount = (pending ?? []).filter(
        (t: { type?: string; status?: string }) =>
          t.type === 'deposit' && t.status === 'pending',
      ).length;
      setPendingDeposits(depositCount);

      const mapped: Notif[] = (notifs ?? []).map((n) => ({
        id: n.id,
        title: n.title,
        message: n.message,
        isRead: n.isRead,
        href: n.title?.toLowerCase().includes('deposit')
          ? '/admin/financials'
          : n.title?.toLowerCase().includes('support')
            ? '/admin/support'
            : undefined,
      }));

      if (
        depositCount > 0 &&
        !mapped.some((n) => n.title.toLowerCase().includes('deposit') && !n.isRead)
      ) {
        mapped.unshift({
          id: 'pending-deposits-summary',
          title: 'Pending Deposit Requests',
          message: `${depositCount} deposit(s) waiting for approval in Financial Ledger.`,
          isRead: false,
          href: '/admin/financials',
        });
      }

      setNotifications(mapped);
    } catch {
      setNotifications([]);
      setPendingDeposits(0);
    }
  }, []);

  useEffect(() => {
    load();
    const id = setInterval(load, 8000);
    return () => clearInterval(id);
  }, [load]);

  const unread =
    notifications.filter((n) => !n.isRead).length || (pendingDeposits > 0 ? 1 : 0);

  const onClickNotif = async (n: Notif) => {
    if (n.id !== 'pending-deposits-summary' && !n.isRead) {
      try {
        await api.markNotificationRead(n.id);
      } catch {
        /* ignore */
      }
    }
    setOpen(false);
    if (n.href) router.push(n.href);
    load();
  };

  const logout = () => {
    clearAdminSession();
    setAccessToken(null);
    router.replace('/admin/login');
  };

  const displayName = me?.gamertag ?? 'Admin';
  const displayEmail = (me as ApiUser & { email?: string })?.email;

  return (
    <header className="admin-topbar" ref={menuRef}>
      <h2 className="text-lg font-extrabold tracking-wide">
        RUSH ZONE <span className="text-[var(--spark)]">ADMIN</span>
      </h2>
      <div className="flex items-center gap-3 relative">
        <button
          type="button"
          onClick={() => {
            setOpen((v) => !v);
            setUserOpen(false);
            if (!open) load();
          }}
          style={{
            position: 'relative',
            background: 'var(--bg-inset)',
            border: '1px solid var(--border)',
            borderRadius: 10,
            width: 40,
            height: 40,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            color: 'var(--text)',
          }}
          aria-label="Notifications"
        >
          <Bell size={18} />
          {unread > 0 && (
            <span
              style={{
                position: 'absolute',
                top: -4,
                right: -4,
                minWidth: 18,
                height: 18,
                borderRadius: 9,
                background: '#FF6B2C',
                color: '#fff',
                fontSize: 10,
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '0 4px',
              }}
            >
              {unread > 9 ? '9+' : unread}
            </span>
          )}
        </button>

        {open && (
          <div
            style={{
              position: 'absolute',
              top: 48,
              right: 160,
              width: 360,
              maxHeight: 420,
              overflowY: 'auto',
              background: 'var(--bg-card)',
              border: '1px solid var(--border)',
              borderRadius: 12,
              zIndex: 50,
              padding: 12,
            }}
          >
            <div style={{ fontWeight: 800, marginBottom: 8, color: 'var(--text)' }}>
              Notifications {unread > 0 ? `(${unread})` : ''}
            </div>
            {notifications.length === 0 ? (
              <div style={{ color: 'var(--text-3)', fontSize: 13, padding: 12, textAlign: 'center' }}>
                No notifications yet
              </div>
            ) : (
              notifications.slice(0, 25).map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => onClickNotif(n)}
                  style={{
                    display: 'block',
                    width: '100%',
                    textAlign: 'left',
                    padding: '10px 8px',
                    borderBottom: '1px solid var(--border)',
                    opacity: n.isRead ? 0.65 : 1,
                    background: 'transparent',
                    border: 'none',
                    borderBottomStyle: 'solid',
                    borderBottomWidth: 1,
                    borderBottomColor: 'var(--border)',
                    cursor: 'pointer',
                    color: 'inherit',
                  }}
                >
                  <div style={{ fontWeight: n.isRead ? 600 : 800, fontSize: 13, color: 'var(--text)' }}>
                    {n.title}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-2)', marginTop: 2 }}>{n.message}</div>
                </button>
              ))
            )}
          </div>
        )}

        <div style={{ position: 'relative' }}>
          <button
            type="button"
            onClick={() => {
              setUserOpen((v) => !v);
              setOpen(false);
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              background: 'var(--bg-inset)',
              border: '1px solid var(--border)',
              borderRadius: 10,
              padding: '6px 10px 6px 6px',
              cursor: 'pointer',
              color: 'var(--text)',
            }}
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--spark-gradient)]">
              👑
            </div>
            <div style={{ textAlign: 'left', lineHeight: 1.2 }}>
              <div style={{ fontSize: 13, fontWeight: 700 }}>{displayName}</div>
              <div style={{ fontSize: 11, color: 'var(--text-3)', textTransform: 'uppercase' }}>
                {me?.role ?? 'admin'}
              </div>
            </div>
            <ChevronDown size={16} color="var(--text-3)" />
          </button>

          {userOpen && (
            <div
              style={{
                position: 'absolute',
                top: 52,
                right: 0,
                width: 280,
                background: 'var(--bg-card)',
                border: '1px solid var(--border)',
                borderRadius: 12,
                zIndex: 60,
                padding: 12,
              }}
            >
              <div style={{ padding: '8px 8px 12px', borderBottom: '1px solid var(--border)' }}>
                <div style={{ fontWeight: 800, color: 'var(--text)' }}>{displayName}</div>
                {displayEmail && (
                  <div style={{ fontSize: 12, color: 'var(--text-2)', marginTop: 4 }}>{displayEmail}</div>
                )}
                <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 4 }}>
                  UID {me?.uid ?? '—'} · Level {me?.level ?? '—'}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setUserOpen(false);
                  router.push('/admin/settings');
                }}
                style={menuBtnStyle}
              >
                <Settings size={16} /> Settings
              </button>
              <button
                type="button"
                onClick={() => {
                  setUserOpen(false);
                  router.push('/admin/overview');
                }}
                style={menuBtnStyle}
              >
                <User size={16} /> Dashboard
              </button>
              <button
                type="button"
                onClick={logout}
                style={{ ...menuBtnStyle, color: '#FF4500' }}
              >
                <LogOut size={16} /> Log out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

const menuBtnStyle: CSSProperties = {
  width: '100%',
  display: 'flex',
  alignItems: 'center',
  gap: 10,
  padding: '10px 8px',
  background: 'transparent',
  border: 'none',
  color: 'var(--text)',
  fontWeight: 600,
  fontSize: 13,
  cursor: 'pointer',
  borderRadius: 8,
  textAlign: 'left',
};
