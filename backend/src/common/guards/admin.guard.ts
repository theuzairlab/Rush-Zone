import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { SupabaseAuthGuard } from './supabase-auth.guard';

@Injectable()
export class AdminGuard extends SupabaseAuthGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    await super.canActivate(context);
    const request = context.switchToHttp().getRequest();
    const role = request.user?.role;
    if (role !== 'superadmin' && role !== 'support' && role !== 'admin') {
      throw new ForbiddenException('Admin access required');
    }
    return true;
  }
}
