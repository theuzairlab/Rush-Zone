import { BadRequestException, Injectable, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';
import { DEMO_TOURNAMENTS } from '../common/demo-data';
import {
  CreateTournamentDto,
  UpdateTournamentDto,
} from './dto/tournament.dto';

function mapTournament(row: Record<string, unknown>) {
  return {
    id: row.id as string,
    name: row.title as string,
    map: row.map as string,
    mode: row.mode as string,
    type: row.type as string,
    entryFee: row.entry_fee as number,
    prizePool: row.prize_pool as number,
    slots: {
      filled: (row.filled_slots as number) ?? 0,
      total: row.max_slots as number,
    },
    startTime: row.start_time as string,
    status: row.status as string,
    banner: row.banner as string,
    managedBy: row.managed_by as string | null,
    createdAt: row.created_at as string,
  };
}

@Injectable()
export class TournamentsService {
  constructor(private readonly supabase: SupabaseService) {}

  async findAll(status?: string, userId?: string) {
    if (!this.supabase.isConfigured) {
      const demo = DEMO_TOURNAMENTS;
      return status ? demo.filter((t) => t.status === status) : demo;
    }

    let query = this.supabase.admin
      .from('tournaments')
      .select('*')
      .order('created_at', { ascending: false });

    if (status) query = query.eq('status', status);

    const { data, error } = await query;
    if (error) throw error;
    const tournaments = (data ?? []).map(mapTournament);

    if (!userId) return tournaments;

    const { data: regs } = await this.supabase.admin
      .from('tournament_registrations')
      .select('tournament_id')
      .eq('user_id', userId);
    const registered = new Set((regs ?? []).map((r) => r.tournament_id));
    return tournaments.map((t) => ({ ...t, isRegistered: registered.has(t.id) }));
  }

  async findOne(id: string, userId?: string) {
    if (!this.supabase.isConfigured) {
      const found = DEMO_TOURNAMENTS.find((t) => t.id === id);
      if (!found) throw new NotFoundException('Tournament not found');
      return found;
    }

    const { data, error } = await this.supabase.admin
      .from('tournaments')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !data) throw new NotFoundException('Tournament not found');
    const tournament = mapTournament(data);

    if (!userId) return { ...tournament, isRegistered: false };

    const { data: reg } = await this.supabase.admin
      .from('tournament_registrations')
      .select('user_id')
      .eq('tournament_id', id)
      .eq('user_id', userId)
      .maybeSingle();

    return { ...tournament, isRegistered: !!reg };
  }

  async myRegistrations(userId: string) {
    const { data } = await this.supabase.admin
      .from('tournament_registrations')
      .select('tournament_id')
      .eq('user_id', userId);
    return (data ?? []).map((r) => r.tournament_id as string);
  }

  async listRegistrations(tournamentId: string) {
    await this.findOne(tournamentId);

    const { data, error } = await this.supabase.admin
      .from('tournament_registrations')
      .select('user_id, registered_at, user:users(id, gamertag, uid)')
      .eq('tournament_id', tournamentId)
      .order('registered_at', { ascending: true });

    if (error) throw error;

    return (data ?? []).map((row) => {
      const user = row.user as { id?: string; gamertag?: string; uid?: string } | null;
      const gamertag = user?.gamertag ?? 'Player';
      return {
        id: row.user_id as string,
        name: gamertag,
        status: 'Registered',
        captain: { name: gamertag, uid: user?.uid ?? '—' },
        members: [] as Array<{ name: string; uid: string }>,
        registeredAt: row.registered_at as string,
      };
    });
  }

  async create(dto: CreateTournamentDto, adminId: string) {
    if (!this.supabase.isConfigured) {
      throw new ServiceUnavailableException('Configure Supabase to create tournaments');
    }

    const { data, error } = await this.supabase.admin
      .from('tournaments')
      .insert({
        title: dto.title,
        map: dto.map ?? 'Bermuda',
        mode: dto.mode ?? 'Battle Royale',
        type: dto.type ?? 'squad',
        entry_fee: dto.entryFee ?? 0,
        prize_pool: dto.prizePool ?? 0,
        max_slots: dto.maxSlots,
        start_time: dto.startTime ?? new Date().toISOString(),
        status: dto.status ?? 'upcoming',
        banner:
          dto.banner ??
          'linear-gradient(135deg, #FF6B2C 0%, #FFD700 100%)',
        managed_by: adminId,
      })
      .select()
      .single();

    if (error) throw error;
    return mapTournament(data);
  }

  async update(id: string, dto: UpdateTournamentDto) {
    const payload: Record<string, unknown> = {};
    if (dto.title !== undefined) payload.title = dto.title;
    if (dto.map !== undefined) payload.map = dto.map;
    if (dto.mode !== undefined) payload.mode = dto.mode;
    if (dto.type !== undefined) payload.type = dto.type;
    if (dto.entryFee !== undefined) payload.entry_fee = dto.entryFee;
    if (dto.prizePool !== undefined) payload.prize_pool = dto.prizePool;
    if (dto.maxSlots !== undefined) payload.max_slots = dto.maxSlots;
    if (dto.filledSlots !== undefined) payload.filled_slots = dto.filledSlots;
    if (dto.startTime !== undefined) payload.start_time = dto.startTime;
    if (dto.status !== undefined) payload.status = dto.status;
    if (dto.banner !== undefined) payload.banner = dto.banner;

    const { data, error } = await this.supabase.admin
      .from('tournaments')
      .update(payload)
      .eq('id', id)
      .select()
      .single();

    if (error || !data) throw new NotFoundException('Tournament not found');
    return mapTournament(data);
  }

  async register(tournamentId: string, userId: string) {
    const tournament = await this.findOne(tournamentId);
    if (tournament.slots.filled >= tournament.slots.total) {
      throw new BadRequestException('Tournament is full');
    }

    const { data: existing } = await this.supabase.admin
      .from('tournament_registrations')
      .select('user_id')
      .eq('tournament_id', tournamentId)
      .eq('user_id', userId)
      .maybeSingle();

    if (existing) throw new BadRequestException('Already registered');

    if (tournament.entryFee > 0) {
      const { data: user } = await this.supabase.admin
        .from('users')
        .select('fc_balance')
        .eq('id', userId)
        .single();

      if (!user || user.fc_balance < tournament.entryFee) {
        throw new BadRequestException('Insufficient FC for entry fee');
      }

      await this.supabase.admin
        .from('users')
        .update({ fc_balance: user.fc_balance - tournament.entryFee })
        .eq('id', userId);

      await this.supabase.admin.from('transactions').insert({
        type: 'entry',
        amount: tournament.entryFee,
        status: 'approved',
        sender_id: userId,
        title: `Entry: ${tournament.name}`,
      });
    }

    const { error: regError } = await this.supabase.admin
      .from('tournament_registrations')
      .insert({ tournament_id: tournamentId, user_id: userId });

    if (regError) throw regError;

    await this.supabase.admin
      .from('tournaments')
      .update({ filled_slots: tournament.slots.filled + 1 })
      .eq('id', tournamentId);

    return this.findOne(tournamentId, userId);
  }
}
