import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { storage } from '@/lib/storage';
import { player as defaultPlayer } from '@/lib/data/mock';
import { api, setAccessToken, ApiUser } from '@/lib/api/client';
import { resetRealtimeClients } from '@/lib/realtime';

type AuthContextValue = {
  isLoggedIn: boolean;
  isReady: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, gamertag: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  playerGamertag: string;
  user: ApiUser | null;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [playerGamertag, setPlayerGamertag] = useState(defaultPlayer.gamertag);
  const [user, setUser] = useState<ApiUser | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const token = await storage.getItem('rz_access_token');
        if (token) {
          try {
            const profile = await api.me();
            setUser(profile);
            setPlayerGamertag(profile.gamertag);
            setIsLoggedIn(true);
          } catch {
            await setAccessToken(null);
          }
        } else {
          const loggedIn = await storage.getItem('spark_logged_in');
          const tag = await storage.getItem('spark_player_gamertag');
          setIsLoggedIn(loggedIn === 'true');
          if (tag) setPlayerGamertag(tag);
        }
      } catch {
        // Storage unavailable — start logged out with defaults
      } finally {
        setIsReady(true);
      }
    })();
  }, []);

  const login = async (email: string, password: string) => {
    const res = await api.login(email, password);
    await setAccessToken(res.accessToken);
    setUser(res.user);
    setPlayerGamertag(res.user.gamertag);
    setIsLoggedIn(true);
  };

  const register = async (email: string, password: string, gamertag: string) => {
    const res = await api.register(email, password, gamertag);
    if (res.accessToken) {
      await setAccessToken(res.accessToken);
      setUser(res.user);
      setPlayerGamertag(res.user.gamertag);
      setIsLoggedIn(true);
    }
  };

  const refreshUser = async () => {
    try {
      const profile = await api.me();
      setUser(profile);
      setPlayerGamertag(profile.gamertag);
      setIsLoggedIn(true);
    } catch {
      await setAccessToken(null);
      setUser(null);
      setIsLoggedIn(false);
    }
  };

  const logout = async () => {
    await setAccessToken(null);
    resetRealtimeClients();
    await storage.removeItem('spark_logged_in');
    setUser(null);
    setIsLoggedIn(false);
  };

  const value = useMemo(
    () => ({ isLoggedIn, isReady, login, register, logout, refreshUser, playerGamertag, user }),
    [isLoggedIn, isReady, playerGamertag, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
