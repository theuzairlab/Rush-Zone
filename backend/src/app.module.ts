import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import configuration from './config/configuration';
import { SupabaseModule } from './supabase/supabase.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { TournamentsModule } from './tournaments/tournaments.module';
import { WalletModule } from './wallet/wallet.module';
import { PostsModule } from './posts/posts.module';
import { AdminModule } from './admin/admin.module';
import { HealthModule } from './health/health.module';
import { NotificationsModule } from './notifications/notifications.module';
import { MatchesModule } from './matches/matches.module';
import { ClansModule } from './clans/clans.module';
import { SupportModule } from './support/support.module';
import { RealtimeModule } from './realtime/realtime.module';
import { UploadsModule } from './uploads/uploads.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, load: [configuration] }),
    SupabaseModule,
    AuthModule,
    UsersModule,
    TournamentsModule,
    WalletModule,
    PostsModule,
    AdminModule,
    HealthModule,
    NotificationsModule,
    MatchesModule,
    ClansModule,
    SupportModule,
    RealtimeModule,
    UploadsModule,
  ],
})
export class AppModule {}
