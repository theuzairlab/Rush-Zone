import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme as useSystemScheme } from 'react-native';
import { storage } from '@/lib/storage';
import { RushColorScheme, RushColors, RushTheme } from '@/constants/rush-theme';

type ThemeContextValue = {
  scheme: RushColorScheme;
  colors: RushColors;
  toggleTheme: () => void;
  isReady: boolean;
};

const STORAGE_KEY = 'spark-theme';

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const system = useSystemScheme();
  const [scheme, setScheme] = useState<RushColorScheme>(system === 'dark' ? 'dark' : 'light');
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const saved = await storage.getItem(STORAGE_KEY);
        if (saved === 'dark' || saved === 'light') setScheme(saved);
      } catch {
        // use system/default scheme
      } finally {
        setIsReady(true);
      }
    })();
  }, []);

  const toggleTheme = useCallback(() => {
    setScheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      storage.setItem(STORAGE_KEY, next).catch(() => {});
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({
      scheme,
      colors: RushTheme[scheme],
      toggleTheme,
      isReady,
    }),
    [scheme, toggleTheme, isReady],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useRushTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useRushTheme must be used within ThemeProvider');
  return ctx;
}
