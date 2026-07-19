import { useEffect, useState, useCallback } from 'react';
import { api } from '@/lib/api/client';

export type ClanCardView = {
  id: string;
  name: string;
  tag: string;
  members: number;
  winRate: number;
  activeWar?: boolean;
  logo?: string;
  banner?: string;
};

function mapClan(c: Awaited<ReturnType<typeof api.clans>>[number]): ClanCardView {
  const total = c.wins + c.losses;
  return {
    id: c.id,
    name: c.name,
    tag: c.tag,
    members: c.memberCount,
    winRate: total > 0 ? Math.round((c.wins / total) * 100) : 0,
    banner: c.banner,
    logo: c.image,
  };
}

export function useClans() {
  const [clans, setClans] = useState<ClanCardView[]>([]);
  const [myClan, setMyClan] = useState<ClanCardView | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const [all, mine] = await Promise.all([
        api.clans(),
        api.myClan().catch(() => null),
      ]);
      setClans(all.map(mapClan));
      setMyClan(mine ? mapClan(mine) : null);
    } catch {
      setClans([]);
      setMyClan(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { clans, myClan, loading, refresh };
}
