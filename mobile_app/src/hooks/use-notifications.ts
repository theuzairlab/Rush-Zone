import { useEffect, useState, useCallback } from 'react';
import { api, Notification } from '@/lib/api/client';
import { subscribeToTable } from '@/lib/realtime';
import { useAuth } from '@/providers/auth-provider';

export function useNotifications() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const data = await api.notifications();
      setNotifications(data);
    } catch {
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    if (!user?.id) return;

    let unsubscribe = () => {};
    subscribeToTable(`notifications-${user.id}`, 'notifications', {
      event: 'INSERT',
      filter: `target_user_id=eq.${user.id}`,
      onChange: () => {
        refresh();
      },
    }).then((fn) => {
      unsubscribe = fn;
    });

    return () => unsubscribe();
  }, [user?.id, refresh]);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return { notifications, unreadCount, loading, refresh };
}
