import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';
import { UpdateProfileDto } from './dto/user.dto';

function mapUser(row: Record<string, unknown>) {
  return {
    id: row.id,
    gamertag: row.gamertag,
    uid: row.uid,
    role: row.role,
    fcBalance: row.fc_balance,
    level: row.level,
    reputation: row.reputation,
    mmr: row.mmr ?? 1000,
    isVerified: row.is_verified,
    isOfficial: row.is_official,
    bio: row.bio,
    avatarUrl: row.avatar_url,
    followerCount: row.follower_count,
    followingCount: row.following_count,
    createdAt: row.created_at,
  };
}

@Injectable()
export class UsersService {
  constructor(private readonly supabase: SupabaseService) {}

  async findOne(id: string) {
    const { data, error } = await this.supabase.admin
      .from('users')
      .select('*')
      .eq('id', id)
      .single();
    if (error || !data) throw new NotFoundException('User not found');
    return mapUser(data);
  }

  async findByGamertag(gamertag: string) {
    const { data, error } = await this.supabase.admin
      .from('users')
      .select('*')
      .ilike('gamertag', gamertag)
      .single();
    if (error || !data) throw new NotFoundException('User not found');
    return mapUser(data);
  }

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    const payload: Record<string, unknown> = {};
    if (dto.gamertag) payload.gamertag = dto.gamertag;
    if (dto.bio !== undefined) payload.bio = dto.bio;
    if (dto.avatarUrl !== undefined) payload.avatar_url = dto.avatarUrl;
    if (dto.mmr !== undefined) payload.mmr = dto.mmr;

    const { data, error } = await this.supabase.admin
      .from('users')
      .update(payload)
      .eq('id', userId)
      .select()
      .single();
    if (error || !data) throw new NotFoundException('User not found');
    return mapUser(data);
  }

  async follow(followerId: string, targetId: string) {
    if (followerId === targetId) {
      throw new BadRequestException('Cannot follow yourself');
    }

    const { data: target } = await this.supabase.admin
      .from('users')
      .select('is_official, follower_count')
      .eq('id', targetId)
      .single();

    if (!target?.is_official) {
      throw new BadRequestException('Can only follow official accounts');
    }

    const { error: insertError } = await this.supabase.admin.from('followers').insert({
      follower_id: followerId,
      following_id: targetId,
    });

    // Already following — treat as success
    if (insertError && !insertError.message?.includes('duplicate') && insertError.code !== '23505') {
      throw new BadRequestException(insertError.message);
    }

    if (!insertError) {
      await this.supabase.admin
        .from('users')
        .update({ follower_count: (target.follower_count ?? 0) + 1 })
        .eq('id', targetId);

      const { data: follower } = await this.supabase.admin
        .from('users')
        .select('following_count')
        .eq('id', followerId)
        .single();

      await this.supabase.admin
        .from('users')
        .update({ following_count: (follower?.following_count ?? 0) + 1 })
        .eq('id', followerId);
    }

    return { success: true };
  }

  async getOfficialAdmins() {
    const { data, error } = await this.supabase.admin
      .from('users')
      .select('*')
      .eq('is_official', true)
      .order('follower_count', { ascending: false });
    if (error) throw error;
    return (data ?? []).map(mapUser);
  }
}
