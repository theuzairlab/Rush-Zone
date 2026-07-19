import { Controller, Get } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Controller('realtime')
export class RealtimeController {
  constructor(private readonly config: ConfigService) {}

  @Get('config')
  getConfig() {
    return {
      supabaseUrl: this.config.get('supabase.url'),
      supabaseAnonKey: this.config.get('supabase.anonKey'),
      channels: {
        matchMessages: 'match_messages',
        notifications: 'notifications',
        matches: 'matches',
        supportMessages: 'support_messages',
      },
    };
  }
}
