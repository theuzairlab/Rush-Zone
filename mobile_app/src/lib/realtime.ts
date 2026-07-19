import { createClient, type RealtimeChannel, type SupabaseClient } from '@supabase/supabase-js';
import { storage } from '@/lib/storage';
import { api } from '@/lib/api/client';

const TOKEN_KEY = 'rz_access_token';

type RealtimeConfig = {
  supabaseUrl: string;
  supabaseAnonKey: string;
  channels: Record<string, string>;
};

export type PostgresChangePayload = {
  eventType: 'INSERT' | 'UPDATE' | 'DELETE';
  new: Record<string, unknown>;
  old: Record<string, unknown>;
};

let configCache: RealtimeConfig | null = null;
let authedClient: SupabaseClient | null = null;
let publicClient: SupabaseClient | null = null;
let currentToken: string | null = null;

async function getConfig(): Promise<RealtimeConfig> {
  if (!configCache) configCache = await api.realtimeConfig();
  return configCache;
}

export async function getPublicRealtimeClient(): Promise<SupabaseClient> {
  const cfg = await getConfig();
  if (!publicClient) {
    publicClient = createClient(cfg.supabaseUrl, cfg.supabaseAnonKey, {
      auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
    });
  }
  return publicClient;
}

export async function getRealtimeClient(): Promise<SupabaseClient | null> {
  const token = await storage.getItem(TOKEN_KEY);
  if (!token) return null;

  const cfg = await getConfig();
  if (authedClient && currentToken === token) return authedClient;

  if (authedClient) await authedClient.removeAllChannels();

  authedClient = createClient(cfg.supabaseUrl, cfg.supabaseAnonKey, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
  });
  await authedClient.realtime.setAuth(token);
  currentToken = token;
  return authedClient;
}

export async function subscribeToTable(
  channelName: string,
  table: string,
  options: {
    event?: 'INSERT' | 'UPDATE' | 'DELETE' | '*';
    filter?: string;
    authenticated?: boolean;
    onChange: (payload: PostgresChangePayload) => void;
  },
): Promise<() => void> {
  const supabase = options.authenticated === false
    ? await getPublicRealtimeClient()
    : await getRealtimeClient();

  if (!supabase) return () => {};

  const channel: RealtimeChannel = supabase
    .channel(channelName)
    .on(
      'postgres_changes',
      {
        event: options.event ?? '*',
        schema: 'public',
        table,
        ...(options.filter ? { filter: options.filter } : {}),
      },
      (payload) => {
        options.onChange({
          eventType: payload.eventType as PostgresChangePayload['eventType'],
          new: (payload.new ?? {}) as Record<string, unknown>,
          old: (payload.old ?? {}) as Record<string, unknown>,
        });
      },
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}

export function resetRealtimeClients(): void {
  authedClient?.removeAllChannels();
  publicClient?.removeAllChannels();
  authedClient = null;
  publicClient = null;
  currentToken = null;
  configCache = null;
}
