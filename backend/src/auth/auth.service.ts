import {
  BadRequestException,
  Injectable,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';
import { LoginDto, RegisterDto } from './dto/auth.dto';

@Injectable()
export class AuthService {
  constructor(private readonly supabase: SupabaseService) {}

  async register(dto: RegisterDto) {
    if (!this.supabase.isConfigured) {
      throw new ServiceUnavailableException(
        'Supabase not configured. Copy backend/.env.example to .env and add your keys.',
      );
    }

    const { data, error } = await this.supabase.anon.auth.signUp({
      email: dto.email,
      password: dto.password,
      options: {
        data: {
          gamertag: dto.gamertag,
          uid: dto.uid ?? this.generateUid(),
        },
      },
    });

    if (error) throw new BadRequestException(error.message);
    if (!data.session) {
      return {
        message: 'Registration successful. Check email to confirm account.',
        user: data.user,
      };
    }

    const profile = await this.getProfile(data.user!.id);
    return {
      accessToken: data.session.access_token,
      refreshToken: data.session.refresh_token,
      user: profile,
    };
  }

  async login(dto: LoginDto) {
    if (!this.supabase.isConfigured) {
      throw new ServiceUnavailableException(
        'Supabase not configured. Copy backend/.env.example to .env and add your keys.',
      );
    }

    const { data, error } = await this.supabase.anon.auth.signInWithPassword({
      email: dto.email,
      password: dto.password,
    });

    if (error || !data.session) {
      throw new UnauthorizedException(error?.message ?? 'Invalid credentials');
    }

    const profile = await this.getProfile(data.user.id);
    if (profile.accountStatus === 'banned') {
      throw new UnauthorizedException('Your account has been permanently banned.');
    }
    if (profile.accountStatus === 'suspended') {
      throw new UnauthorizedException(
        `Your account is suspended until ${profile.suspendedUntil ? new Date(profile.suspendedUntil).toLocaleString() : 'further notice'}.`,
      );
    }

    return {
      accessToken: data.session.access_token,
      refreshToken: data.session.refresh_token,
      user: profile,
    };
  }

  async me(userId: string) {
    return this.getProfile(userId);
  }

  private async getProfile(userId: string) {
    const { data, error } = await this.supabase.admin
      .from('users')
      .select('*')
      .eq('id', userId)
      .single();

    if (error || !data) {
      throw new UnauthorizedException('User profile not found');
    }

    // Auto-lift expired suspensions
    if (
      data.account_status === 'suspended' &&
      data.suspended_until &&
      new Date(data.suspended_until).getTime() <= Date.now()
    ) {
      await this.supabase.admin
        .from('users')
        .update({ account_status: 'active', suspended_until: null })
        .eq('id', userId);
      data.account_status = 'active';
      data.suspended_until = null;
    }

    let email: string | null = null;
    try {
      const { data: authUser } = await this.supabase.admin.auth.admin.getUserById(userId);
      email = authUser.user?.email ?? null;
    } catch {
      email = null;
    }

    return {
      id: data.id,
      gamertag: data.gamertag,
      uid: data.uid,
      email,
      role: data.role,
      fcBalance: data.fc_balance,
      level: data.level,
      reputation: data.reputation,
      isVerified: data.is_verified,
      isOfficial: data.is_official,
      bio: data.bio,
      followerCount: data.follower_count,
      followingCount: data.following_count,
      accountStatus: data.account_status ?? 'active',
      suspendedUntil: data.suspended_until ?? null,
    };
  }

  private generateUid(): string {
    return String(Math.floor(10000000 + Math.random() * 90000000));
  }
}
