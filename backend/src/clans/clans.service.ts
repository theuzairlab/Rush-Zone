import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';
import { CreateClanDto, UpdateClanDto } from './dto/clan.dto';

function mapClan(row: Record<string, unknown>) {
  return {
    id: row.id,
    name: row.name,
    tag: row.tag,
    description: row.description,
    leaderId: row.leader_id,
    memberCount: row.member_count,
    wins: row.wins,
    losses: row.losses,
    rank: row.rank,
    banner: row.banner,
    image: row.image,
    createdAt: row.created_at,
  };
}

@Injectable()
export class ClansService {
  constructor(private readonly supabase: SupabaseService) {}

  async findAll() {
    const { data, error } = await this.supabase.admin
      .from('clans')
      .select('*')
      .order('rank', { ascending: true });
    if (error) throw error;
    return (data ?? []).map(mapClan);
  }

  async findOne(id: string) {
    const { data, error } = await this.supabase.admin
      .from('clans')
      .select('*, members:clan_members(user_id, role, user:users(id, gamertag, level, mmr))')
      .eq('id', id)
      .single();
    if (error || !data) throw new NotFoundException('Clan not found');
    return {
      ...mapClan(data),
      members: data.members ?? [],
    };
  }

  async getMyClan(userId: string) {
    const { data } = await this.supabase.admin
      .from('clan_members')
      .select('clan_id, role, clan:clans(*)')
      .eq('user_id', userId)
      .maybeSingle();
    if (!data?.clan) return null;
    const clan = data.clan as unknown as Record<string, unknown>;
    return { ...mapClan(clan), myRole: data.role };
  }

  async create(userId: string, dto: CreateClanDto) {
    const existing = await this.getMyClan(userId);
    if (existing) throw new BadRequestException('Already in a clan');

    const { data, error } = await this.supabase.admin
      .from('clans')
      .insert({
        name: dto.name,
        tag: dto.tag.toUpperCase(),
        description: dto.description ?? '',
        leader_id: userId,
      })
      .select()
      .single();

    if (error) throw error;

    await this.supabase.admin.from('clan_members').insert({
      clan_id: data.id,
      user_id: userId,
      role: 'leader',
    });

    return mapClan(data);
  }

  async join(userId: string, clanId: string) {
    const existing = await this.getMyClan(userId);
    if (existing) throw new BadRequestException('Already in a clan');

    await this.supabase.admin.from('clan_members').insert({
      clan_id: clanId,
      user_id: userId,
      role: 'member',
    });

    const { data: clan } = await this.supabase.admin
      .from('clans')
      .select('member_count')
      .eq('id', clanId)
      .single();

    await this.supabase.admin
      .from('clans')
      .update({ member_count: (clan?.member_count ?? 0) + 1 })
      .eq('id', clanId);

    return this.findOne(clanId);
  }

  async update(clanId: string, userId: string, dto: UpdateClanDto) {
    const { data: clan } = await this.supabase.admin
      .from('clans')
      .select('leader_id')
      .eq('id', clanId)
      .single();

    if (!clan || clan.leader_id !== userId) {
      throw new BadRequestException('Only clan leader can edit');
    }

    const payload: Record<string, unknown> = {};
    if (dto.name) payload.name = dto.name;
    if (dto.tag) payload.tag = dto.tag.toUpperCase();
    if (dto.description !== undefined) payload.description = dto.description;

    const { data, error } = await this.supabase.admin
      .from('clans')
      .update(payload)
      .eq('id', clanId)
      .select()
      .single();

    if (error) throw error;
    return mapClan(data);
  }
}
