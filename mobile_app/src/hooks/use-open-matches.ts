import { useEffect, useState, useCallback } from 'react';
import { api } from '@/lib/api/client';
import { subscribeToTable } from '@/lib/realtime';

export function useOpenMatches() {
  const [matches, setMatches] = useState<Awaited<ReturnType<typeof api.openMatches>>>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const data = await api.openMatches();
      setMatches(data);
    } catch {
      setMatches([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();

    let unsubInsert = () => {};
    let unsubUpdate = () => {};

    Promise.all([
      subscribeToTable('open-matches-insert', 'matches', {
        event: 'INSERT',
        authenticated: false,
        onChange: () => refresh(),
      }),
      subscribeToTable('open-matches-update', 'matches', {
        event: 'UPDATE',
        authenticated: false,
        onChange: () => refresh(),
      }),
    ]).then(([a, b]) => {
      unsubInsert = a;
      unsubUpdate = b;
    });

    return () => {
      unsubInsert();
      unsubUpdate();
    };
  }, [refresh]);

  return { matches, loading, refresh };
}
