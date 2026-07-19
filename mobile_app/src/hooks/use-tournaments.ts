import { useEffect, useState, useCallback } from 'react';
import { api, Tournament } from '@/lib/api/client';

export function useTournaments() {
  const [tournaments, setTournaments] = useState<(Tournament & { isRegistered?: boolean })[]>([]);
  const [loading, setLoading] = useState(true);
  const [fromApi, setFromApi] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const [data, regs] = await Promise.all([
        api.tournaments(),
        api.myTournamentRegistrations().catch(() => [] as string[]),
      ]);
      const registered = new Set(regs);
      if (data.length > 0) {
        setTournaments(data.map((t) => ({ ...t, isRegistered: registered.has(t.id) || !!t.isRegistered })));
        setFromApi(true);
      } else {
        setTournaments([]);
        setFromApi(true);
      }
    } catch {
      // keep previous / empty — avoid silent mock in production-facing screens
      if (!fromApi) setTournaments([]);
    } finally {
      setLoading(false);
    }
  }, [fromApi]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { tournaments, loading, fromApi, refresh };
}
