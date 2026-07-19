import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { SupabaseService } from '../../supabase/supabase.service';
import { isNetworkFailure } from '../filters/all-exceptions.filter';

@Injectable()
export class SupabaseAuthGuard implements CanActivate {
  constructor(private readonly supabase: SupabaseService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers.authorization as string | undefined;

    if (!authHeader?.startsWith('Bearer ')) {
      throw new UnauthorizedException('Missing bearer token');
    }

    const token = authHeader.slice(7);

    let data: { user: { id: string; email?: string } | null } | null = null;
    let error: { message?: string } | null = null;

    try {
      const result = await this.supabase.admin.auth.getUser(token);
      data = result.data;
      error = result.error;
    } catch (err) {
      if (isNetworkFailure(err)) {
        throw new ServiceUnavailableException(
          'Cannot reach Supabase. Check your internet connection or VPN.',
        );
      }
      throw err;
    }

    if (error || !data?.user) {
      throw new UnauthorizedException('Invalid or expired token');
    }

    let profile: { role?: string } | null = null;
    try {
      const { data: row } = await this.supabase.admin
        .from('users')
        .select('role')
        .eq('id', data.user.id)
        .single();
      profile = row;
    } catch (err) {
      if (isNetworkFailure(err)) {
        throw new ServiceUnavailableException(
          'Cannot reach Supabase. Check your internet connection or VPN.',
        );
      }
      throw err;
    }

    request.user = {
      id: data.user.id,
      email: data.user.email,
      role: profile?.role ?? 'player',
    };
    request.accessToken = token;
    return true;
  }
}
