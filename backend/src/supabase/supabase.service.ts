import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { supabaseFetch } from './supabase-fetch';

@Injectable()
export class SupabaseService implements OnModuleInit {
  private readonly logger = new Logger(SupabaseService.name);
  private adminClient: SupabaseClient | null = null;
  private anonClient: SupabaseClient | null = null;
  private configured = false;
  private reachable = false;

  constructor(private readonly config: ConfigService) {}

  async onModuleInit() {
    const url = this.config.get<string>('supabase.url') ?? '';
    const serviceKey = this.config.get<string>('supabase.serviceRoleKey') ?? '';
    const anonKey = this.config.get<string>('supabase.anonKey') ?? '';

    this.configured = Boolean(
      url && url !== 'https://your-project.supabase.co' && serviceKey && anonKey,
    );

    if (!this.configured) {
      this.logger.warn(
        'Not configured — set SUPABASE_URL, keys in .env. API runs in offline mode.',
      );
      return;
    }

    const clientOpts = {
      global: { fetch: supabaseFetch },
      auth: { autoRefreshToken: false, persistSession: false },
    } as const;

    this.adminClient = createClient(url, serviceKey, clientOpts);
    this.anonClient = createClient(url, anonKey, clientOpts);

    await this.probeConnectivity(url, anonKey);
  }

  private async probeConnectivity(url: string, anonKey: string) {
    try {
      const res = await supabaseFetch(`${url.replace(/\/$/, '')}/auth/v1/health`, {
        headers: { apikey: anonKey },
      });
      this.reachable = res.status < 500;
      if (this.reachable) {
        this.logger.log(`Connected to Supabase (${url})`);
      } else {
        this.logger.warn(`Supabase responded HTTP ${res.status} — check project status`);
      }
    } catch (err) {
      this.reachable = false;
      const detail = err instanceof Error ? err.message : 'unknown error';
      this.logger.error(
        `Cannot reach Supabase at startup: ${detail}. API will return 503 until connectivity recovers.`,
      );
    }
  }

  get isConfigured(): boolean {
    return this.configured;
  }

  get isReachable(): boolean {
    return this.reachable;
  }

  get admin(): SupabaseClient {
    if (!this.adminClient) {
      throw new Error('Supabase not configured. Copy .env.example to .env and add your keys.');
    }
    return this.adminClient;
  }

  get anon(): SupabaseClient {
    if (!this.anonClient) {
      throw new Error('Supabase not configured. Copy .env.example to .env and add your keys.');
    }
    return this.anonClient;
  }

  clientWithToken(accessToken: string): SupabaseClient {
    const url = this.config.get<string>('supabase.url')!;
    const anonKey = this.config.get<string>('supabase.anonKey')!;
    return createClient(url, anonKey, {
      global: {
        headers: { Authorization: `Bearer ${accessToken}` },
        fetch: supabaseFetch,
      },
      auth: { autoRefreshToken: false, persistSession: false },
    });
  }
}
