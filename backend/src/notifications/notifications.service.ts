import { Injectable } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';

@Injectable()
export class NotificationsService {
  constructor(private readonly supabase: SupabaseService) {}

  async findForUser(userId: string) {
    const { data, error } = await this.supabase.admin
      .from('notifications')
      .select('*')
      .or(`target_user_id.eq.${userId},target_user_id.is.null`)
      .order('created_at', { ascending: false })
      .limit(50);
    if (error) throw error;
    return (data ?? []).map((n) => ({
      id: n.id,
      title: n.title,
      message: n.message,
      isRead: n.is_read,
      createdAt: n.created_at,
    }));
  }

  async markRead(userId: string, id: string) {
    await this.supabase.admin
      .from('notifications')
      .update({ is_read: true })
      .eq('id', id)
      .eq('target_user_id', userId);
    return { success: true };
  }

  async markAllRead(userId: string) {
    await this.supabase.admin
      .from('notifications')
      .update({ is_read: true })
      .eq('target_user_id', userId)
      .eq('is_read', false);
    return { success: true };
  }

  async create(targetUserId: string | null, title: string, message: string) {
    await this.supabase.admin.from('notifications').insert({
      target_user_id: targetUserId,
      title,
      message,
      is_read: false,
    });
  }

  async notifyAdmins(title: string, message: string) {
    const { data: admins } = await this.supabase.admin
      .from('users')
      .select('id')
      .in('role', ['superadmin', 'support', 'admin']);
    if (!admins?.length) {
      await this.create(null, title, message);
      return;
    }
    await this.supabase.admin.from('notifications').insert(
      admins.map((a) => ({
        target_user_id: a.id,
        title,
        message,
        is_read: false,
      })),
    );
  }
}
