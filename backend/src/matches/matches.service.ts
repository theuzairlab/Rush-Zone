import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';
import { CreateMatchDto, SendMessageDto } from './dto/match.dto';

function mapMatch(row: Record<string, unknown>) {
  return {
    id: row.id,
    player1Id: row.player1_id,
    player2Id: row.player2_id,
    stakeAmount: row.stake_amount,
    status: row.status,
    chatEnabled: row.chat_enabled,
    createdAt: row.created_at,
  };
}

@Injectable()
export class MatchesService {
  constructor(private readonly supabase: SupabaseService) {}

  async findOpen() {
    const { data, error } = await this.supabase.admin
      .from('matches')
      .select('*, player1:users!matches_player1_id_fkey(id, gamertag, mmr, level)')
      .eq('status', 'pending')
      .is('player2_id', null)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data ?? [];
  }

  async findOne(id: string) {
    const { data, error } = await this.supabase.admin
      .from('matches')
      .select('*')
      .eq('id', id)
      .single();
    if (error || !data) throw new NotFoundException('Match not found');
    return mapMatch(data);
  }

  async create(userId: string, dto: CreateMatchDto) {
    const { data: user } = await this.supabase.admin
      .from('users')
      .select('fc_balance, gamertag')
      .eq('id', userId)
      .single();

    if (!user || user.fc_balance < dto.stakeAmount) {
      throw new BadRequestException('Insufficient FC for stake');
    }

    await this.supabase.admin
      .from('users')
      .update({ fc_balance: user.fc_balance - dto.stakeAmount })
      .eq('id', userId);

    const { data, error } = await this.supabase.admin
      .from('matches')
      .insert({
        player1_id: userId,
        stake_amount: dto.stakeAmount,
        status: 'pending',
      })
      .select()
      .single();

    if (error) throw error;
    return mapMatch(data);
  }

  async join(userId: string, matchId: string) {
    const match = await this.findOne(matchId);
    if (match.status !== 'pending' || match.player2Id) {
      throw new BadRequestException('Match not available');
    }
    if (match.player1Id === userId) {
      throw new BadRequestException('Cannot join your own match');
    }

    const { data: user } = await this.supabase.admin
      .from('users')
      .select('fc_balance')
      .eq('id', userId)
      .single();

    const stake = match.stakeAmount as number;
    if (!user || user.fc_balance < stake) {
      throw new BadRequestException('Insufficient FC for stake');
    }

    await this.supabase.admin
      .from('users')
      .update({ fc_balance: user.fc_balance - stake })
      .eq('id', userId);

    const { data, error } = await this.supabase.admin
      .from('matches')
      .update({ player2_id: userId, status: 'active' })
      .eq('id', matchId)
      .select()
      .single();

    if (error) throw error;
    return mapMatch(data);
  }

  async getMessages(matchId: string) {
    const { data, error } = await this.supabase.admin
      .from('match_messages')
      .select('*, sender:users(id, gamertag)')
      .eq('match_id', matchId)
      .order('created_at', { ascending: true });
    if (error) throw error;
    return (data ?? []).map((m) => ({
      id: m.id,
      content: m.content,
      senderId: m.sender_id,
      senderGamertag: m.sender?.gamertag,
      isImage: m.is_image,
      createdAt: m.created_at,
    }));
  }

  async sendMessage(userId: string, matchId: string, dto: SendMessageDto) {
    const match = await this.findOne(matchId);
    if (!match.chatEnabled) throw new BadRequestException('Chat disabled');
    if (match.player1Id !== userId && match.player2Id !== userId) {
      throw new BadRequestException('Not a participant');
    }

    const { data, error } = await this.supabase.admin
      .from('match_messages')
      .insert({ match_id: matchId, sender_id: userId, content: dto.content })
      .select()
      .single();

    if (error) throw error;
    return { id: data.id, content: data.content, createdAt: data.created_at };
  }
}
