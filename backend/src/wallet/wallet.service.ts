import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';
import { DepositDto, TransferDto } from './dto/wallet.dto';

function mapTransaction(row: Record<string, unknown>) {
  return {
    id: row.id,
    type: row.type,
    amount: row.amount,
    title: row.title,
    tid: row.tid,
    status: row.status,
    senderId: row.sender_id,
    receiverId: row.receiver_id,
    createdAt: row.created_at,
  };
}

@Injectable()
export class WalletService {
  constructor(private readonly supabase: SupabaseService) {}

  async getBalance(userId: string) {
    const { data, error } = await this.supabase.admin
      .from('users')
      .select('fc_balance')
      .eq('id', userId)
      .single();

    if (error || !data) throw new NotFoundException('User not found');
    return { balance: data.fc_balance };
  }

  async getTransactions(userId: string) {
    const { data, error } = await this.supabase.admin
      .from('transactions')
      .select('*')
      .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) throw error;
    return (data ?? []).map(mapTransaction);
  }

  async transfer(userId: string, dto: TransferDto) {
    const { error } = await this.supabase.admin.rpc('transfer_fc', {
      sender_uuid: userId,
      receiver_uuid: dto.receiverId,
      transfer_amount: dto.amount,
    });

    if (error) throw new BadRequestException(error.message);
    return this.getBalance(userId);
  }

  async deposit(userId: string, dto: DepositDto) {
    const { data: user, error: userError } = await this.supabase.admin
      .from('users')
      .select('fc_balance, gamertag')
      .eq('id', userId)
      .single();

    if (userError || !user) throw new NotFoundException('User not found');

    const { error: txError } = await this.supabase.admin
      .from('transactions')
      .insert({
        type: 'deposit',
        amount: dto.amount,
        status: 'pending',
        receiver_id: userId,
        tid: dto.tid,
        title: 'FC Deposit',
      });

    if (txError) throw txError;

    // Notify all admins about the new deposit request
    const { data: admins } = await this.supabase.admin
      .from('users')
      .select('id')
      .in('role', ['superadmin', 'support', 'admin']);

    if (admins?.length) {
      await this.supabase.admin.from('notifications').insert(
        admins.map((a) => ({
          target_user_id: a.id,
          title: 'New Deposit Request',
          message: `${user.gamertag} submitted a deposit of ${dto.amount} FC (TID: ${dto.tid ?? 'n/a'}).`,
        })),
      );
    }

    return { message: 'Deposit request submitted for admin approval', status: 'pending' };
  }

  async withdraw(userId: string, dto: import('./dto/wallet.dto').WithdrawDto) {
    const { data: user, error: userError } = await this.supabase.admin
      .from('users')
      .select('fc_balance, gamertag')
      .eq('id', userId)
      .single();

    if (userError || !user) throw new NotFoundException('User not found');
    if (user.fc_balance < dto.amount) throw new BadRequestException('Insufficient balance');

    // Hold FC immediately
    await this.supabase.admin
      .from('users')
      .update({ fc_balance: user.fc_balance - dto.amount })
      .eq('id', userId);

    await this.supabase.admin.from('transactions').insert({
      type: 'withdraw',
      amount: dto.amount,
      status: 'pending',
      sender_id: userId,
      tid: dto.tid,
      title: 'FC Withdrawal',
    });

    const { data: admins } = await this.supabase.admin
      .from('users')
      .select('id')
      .in('role', ['superadmin', 'support', 'admin']);

    if (admins?.length) {
      await this.supabase.admin.from('notifications').insert(
        admins.map((a) => ({
          target_user_id: a.id,
          title: 'New Withdrawal Request',
          message: `${user.gamertag} requested withdrawal of ${dto.amount} FC.`,
        })),
      );
    }

    return { message: 'Withdrawal request submitted for admin approval', status: 'pending' };
  }
}
