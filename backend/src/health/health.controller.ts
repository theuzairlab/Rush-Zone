import { Controller, Get } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';
import { UploadsService } from '../uploads/uploads.service';

@Controller('health')
export class HealthController {
  constructor(
    private readonly supabase: SupabaseService,
    private readonly uploads: UploadsService,
  ) {}

  @Get()
  async check() {
    let dbOk = false;
    if (this.supabase.isConfigured) {
      try {
        const { error } = await this.supabase.admin
          .from('tournaments')
          .select('id', { count: 'exact', head: true });
        dbOk = !error;
      } catch {
        dbOk = false;
      }
    }

    return {
      status: 'ok',
      service: 'rush-zone-api',
      supabase: this.supabase.isConfigured
        ? dbOk
          ? 'connected'
          : this.supabase.isReachable
            ? 'error'
            : 'unreachable'
        : 'not_configured',
      imagekit: this.uploads.isConfigured ? 'configured' : 'not_configured',
      timestamp: new Date().toISOString(),
    };
  }
}
