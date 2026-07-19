import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { storage } from '@/lib/storage';
import { player } from '@/lib/data/mock';
import { api } from '@/lib/api/client';
import { useAuth } from '@/providers/auth-provider';

type BalanceContextValue = {
  balance: number;
  setBalance: (value: number) => void;
  refreshBalance: () => Promise<void>;
};

const BalanceContext = createContext<BalanceContextValue | null>(null);

export function BalanceProvider({ children }: { children: React.ReactNode }) {
  const { isLoggedIn, user } = useAuth();
  const [balance, setBalanceState] = useState(player.fc);

  const refreshBalance = async () => {
    try {
      const { balance: apiBalance } = await api.walletBalance();
      setBalanceState(apiBalance);
      await storage.setItem('spark_player_balance', String(apiBalance));
    } catch {
      try {
        const saved = await storage.getItem('spark_player_balance');
        if (saved != null) setBalanceState(parseInt(saved, 10));
      } catch {
        // keep default balance
      }
    }
  };

  useEffect(() => {
    (async () => {
      try {
        if (user?.fcBalance != null) {
          setBalanceState(user.fcBalance);
        } else if (isLoggedIn) {
          await refreshBalance();
        } else {
          const saved = await storage.getItem('spark_player_balance');
          if (saved != null) setBalanceState(parseInt(saved, 10));
        }
      } catch {
        // keep default balance
      }
    })();
  }, [isLoggedIn, user?.fcBalance]);

  const setBalance = (value: number) => {
    setBalanceState(value);
    storage.setItem('spark_player_balance', String(value)).catch(() => {});
  };

  const value = useMemo(
    () => ({ balance, setBalance, refreshBalance }),
    [balance],
  );

  return <BalanceContext.Provider value={value}>{children}</BalanceContext.Provider>;
}

export function useBalance() {
  const ctx = useContext(BalanceContext);
  if (!ctx) throw new Error('useBalance must be used within BalanceProvider');
  return ctx;
}
