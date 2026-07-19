import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';

@Injectable()
export class AdminService {
  constructor(private readonly supabase: SupabaseService) {}

  async getOverview() {
    const [users, tournaments, posts, transactions] = await Promise.all([
      this.supabase.admin.from('users').select('id', { count: 'exact', head: true }),
      this.supabase.admin.from('tournaments').select('id, status'),
      this.supabase.admin.from('posts').select('id', { count: 'exact', head: true }),
      this.supabase.admin
        .from('transactions')
        .select('id, status, amount')
        .eq('status', 'pending'),
    ]);

    const liveTournaments =
      tournaments.data?.filter((t) => t.status === 'live').length ?? 0;

    return {
      totalUsers: users.count ?? 0,
      liveTournaments,
      totalPosts: posts.count ?? 0,
      pendingTransactions: transactions.data?.length ?? 0,
      pendingVolume:
        transactions.data?.reduce((sum, t) => sum + (t.amount ?? 0), 0) ?? 0,
    };
  }

  async getUsers() {
    const { data, error } = await this.supabase.admin
      .from('users')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(200);

    if (error) throw error;

    // Email lives in auth.users — join via Admin API
    const emailMap = new Map<string, string>();
    try {
      const { data: authList } = await this.supabase.admin.auth.admin.listUsers({
        page: 1,
        perPage: 1000,
      });
      for (const u of authList?.users ?? []) {
        if (u.email) emailMap.set(u.id, u.email);
      }
    } catch {
      // ignore — email optional if auth list fails
    }

    const penaltiesByUser = new Map<string, unknown[]>();
    try {
      const { data: penalties } = await this.supabase.admin
        .from('user_penalties')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(500);
      for (const p of penalties ?? []) {
        const list = penaltiesByUser.get(p.user_id) ?? [];
        list.push({
          id: p.id,
          date: p.created_at,
          type: p.type,
          tier: p.tier,
          reason: p.reason,
        });
        penaltiesByUser.set(p.user_id, list);
      }
    } catch {
      // table may not exist until migration
    }

    return (data ?? []).map((u) => ({
      id: u.id,
      gamertag: u.gamertag,
      uid: u.uid,
      email: emailMap.get(u.id) ?? null,
      role: u.role,
      fcBalance: u.fc_balance,
      level: u.level,
      mmr: u.mmr ?? 1000,
      isVerified: u.is_verified,
      isOfficial: u.is_official,
      accountStatus: u.account_status ?? 'active',
      suspendedUntil: u.suspended_until ?? null,
      followerCount: u.follower_count ?? 0,
      infractions: penaltiesByUser.get(u.id) ?? [],
    }));
  }

  async getPendingTransactions() {
    return this.getTransactions('pending');
  }

  async getTransactions(status?: string) {
    let query = this.supabase.admin
      .from('transactions')
      .select('*, sender:users!sender_id(gamertag), receiver:users!receiver_id(gamertag)')
      .order('created_at', { ascending: false })
      .limit(200);

    if (status && status !== 'all') {
      query = query.eq('status', status);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data ?? [];
  }

  async approveTransaction(id: string) {
    const { data: tx, error } = await this.supabase.admin
      .from('transactions')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !tx) throw error;
    if (tx.status !== 'pending') return { success: true };

    if (tx.type === 'deposit' && tx.receiver_id) {
      const { data: user } = await this.supabase.admin
        .from('users')
        .select('fc_balance')
        .eq('id', tx.receiver_id)
        .single();

      await this.supabase.admin
        .from('users')
        .update({ fc_balance: (user?.fc_balance ?? 0) + tx.amount })
        .eq('id', tx.receiver_id);

      await this.supabase.admin.from('notifications').insert({
        target_user_id: tx.receiver_id,
        title: 'Deposit Approved!',
        message: `Your deposit of ${tx.amount} FC has been credited to your wallet.`,
      });
    }

    if (tx.type === 'withdraw' && tx.sender_id) {
      await this.supabase.admin.from('notifications').insert({
        target_user_id: tx.sender_id,
        title: 'Withdrawal Approved',
        message: `Your withdrawal of ${tx.amount} FC has been processed.`,
      });
    }

    await this.supabase.admin
      .from('transactions')
      .update({ status: 'approved' })
      .eq('id', id);

    return { success: true };
  }

  async rejectTransaction(id: string) {
    const { data: tx } = await this.supabase.admin
      .from('transactions')
      .select('*')
      .eq('id', id)
      .single();

    if (tx?.type === 'withdraw' && tx.sender_id && tx.status === 'pending') {
      const { data: user } = await this.supabase.admin
        .from('users')
        .select('fc_balance')
        .eq('id', tx.sender_id)
        .single();
      await this.supabase.admin
        .from('users')
        .update({ fc_balance: (user?.fc_balance ?? 0) + tx.amount })
        .eq('id', tx.sender_id);
    }

    if (tx?.receiver_id || tx?.sender_id) {
      await this.supabase.admin.from('notifications').insert({
        target_user_id: tx.type === 'deposit' ? tx.receiver_id : tx.sender_id,
        title: 'Transaction Rejected',
        message: `Your ${tx.type} of ${tx.amount} FC was rejected by admin.`,
      });
    }

    await this.supabase.admin.from('transactions').update({ status: 'rejected' }).eq('id', id);
    return { success: true };
  }

  async updateUser(id: string, updates: Record<string, unknown>) {
    const allowed = [
      'fc_balance',
      'is_verified',
      'is_official',
      'role',
      'account_status',
      'suspended_until',
      'bio',
      'reputation',
    ];
    const payload: Record<string, unknown> = {};
    for (const key of allowed) {
      if (updates[key] !== undefined) payload[key] = updates[key];
    }
    if (!Object.keys(payload).length) throw new BadRequestException('No valid fields');

    const { data, error } = await this.supabase.admin
      .from('users')
      .update(payload)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  /**
   * Real penalty system — persists status + notifies the player.
   * tier: warning | mute | suspend | ban
   */
  async issuePenalty(
    adminId: string,
    userId: string,
    body: { type: string; tier: string; reason: string; durationHours?: number },
  ) {
    const { data: user } = await this.supabase.admin
      .from('users')
      .select('id, gamertag')
      .eq('id', userId)
      .single();
    if (!user) throw new NotFoundException('User not found');

    const tier = (body.tier ?? 'warning').toLowerCase();
    let accountStatus = 'warned';
    let suspendedUntil: string | null = null;
    let title = 'Official Warning';
    let message = `You received an official warning (${body.type}): ${body.reason}`;

    if (tier.includes('mute') || tier === 'tier 2') {
      accountStatus = 'muted';
      title = 'Chat Mute';
      message = `Your chat has been muted (${body.type}): ${body.reason}`;
    } else if (tier.includes('suspend') || tier === 'tier 3') {
      accountStatus = 'suspended';
      const hours = body.durationHours && body.durationHours > 0 ? body.durationHours : 24;
      suspendedUntil = new Date(Date.now() + hours * 60 * 60 * 1000).toISOString();
      title = 'Account Suspended';
      message = `Your account is suspended until ${new Date(suspendedUntil).toLocaleString()}. Reason (${body.type}): ${body.reason}`;
    } else if (tier.includes('ban') || tier === 'tier 4') {
      accountStatus = 'banned';
      title = 'Account Banned';
      message = `Your account has been permanently banned (${body.type}): ${body.reason}`;
    }

    await this.supabase.admin
      .from('users')
      .update({
        account_status: accountStatus,
        suspended_until: suspendedUntil,
      })
      .eq('id', userId);

    try {
      await this.supabase.admin.from('user_penalties').insert({
        user_id: userId,
        admin_id: adminId,
        type: body.type,
        tier: body.tier,
        reason: body.reason,
      });
    } catch {
      // migration may not be applied yet
    }

    await this.supabase.admin.from('notifications').insert({
      target_user_id: userId,
      title,
      message,
      is_read: false,
    });

    return {
      success: true,
      accountStatus,
      suspendedUntil,
      notified: true,
    };
  }

  async warnPostAuthor(adminId: string, postId: string, reason?: string) {
    const { data: post } = await this.supabase.admin
      .from('posts')
      .select('id, author_id, content, author:users!posts_author_id_fkey(gamertag)')
      .eq('id', postId)
      .single();
    if (!post?.author_id) throw new NotFoundException('Post not found');

    const why = reason?.trim() || 'Your community post violated platform rules.';
    await this.issuePenalty(adminId, post.author_id, {
      type: 'Content Moderation',
      tier: 'warning',
      reason: why,
    });

    return { success: true, authorId: post.author_id };
  }

  async getRecentPosts() {
    const { data, error } = await this.supabase.admin
      .from('posts')
      .select('*, author:users!posts_author_id_fkey(id, gamertag)')
      .order('created_at', { ascending: false })
      .limit(50);
    if (error) throw error;
    return data ?? [];
  }

  async getPlatformStats(adminId: string) {
    const { data, error } = await this.supabase.admin.rpc(
      'get_admin_platform_stats',
      { target_admin_id: adminId },
    );
    if (error) throw error;
    return data;
  }
}
