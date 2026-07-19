import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';
import { CreateTicketDto, SendTicketMessageDto } from './dto/support.dto';

@Injectable()
export class SupportService {
  constructor(private readonly supabase: SupabaseService) {}

  private async isStaff(userId: string) {
    const { data } = await this.supabase.admin
      .from('users')
      .select('role')
      .eq('id', userId)
      .single();
    return data?.role === 'superadmin' || data?.role === 'support' || data?.role === 'admin';
  }

  async getMyTickets(userId: string) {
    const { data, error } = await this.supabase.admin
      .from('support_tickets')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data ?? [];
  }

  async createTicket(userId: string, dto: CreateTicketDto) {
    const { data: user } = await this.supabase.admin
      .from('users')
      .select('gamertag')
      .eq('id', userId)
      .single();

    const { data: ticket, error } = await this.supabase.admin
      .from('support_tickets')
      .insert({
        user_id: userId,
        subject: dto.subject,
        category: dto.category ?? 'general',
        status: 'open',
      })
      .select()
      .single();

    if (error) throw error;

    await this.supabase.admin.from('support_messages').insert({
      ticket_id: ticket.id,
      sender_id: userId,
      content: dto.content,
      is_staff: false,
    });

    // Notify all admins — appears in dashboard bell
    const { data: admins } = await this.supabase.admin
      .from('users')
      .select('id')
      .in('role', ['superadmin', 'support', 'admin']);

    if (admins?.length) {
      await this.supabase.admin.from('notifications').insert(
        admins.map((a) => ({
          target_user_id: a.id,
          title: 'New Support Ticket',
          message: `${user?.gamertag ?? 'Player'}: ${dto.subject} — ${dto.content.slice(0, 120)}`,
          is_read: false,
        })),
      );
    }

    return ticket;
  }

  async getMessages(ticketId: string, userId: string) {
    const { data: ticket } = await this.supabase.admin
      .from('support_tickets')
      .select('user_id')
      .eq('id', ticketId)
      .single();

    if (!ticket) throw new NotFoundException('Ticket not found');

    const staff = await this.isStaff(userId);
    if (!staff && ticket.user_id !== userId) {
      throw new ForbiddenException('Not your ticket');
    }

    const { data, error } = await this.supabase.admin
      .from('support_messages')
      .select('*, sender:users(id, gamertag)')
      .eq('ticket_id', ticketId)
      .order('created_at', { ascending: true });

    if (error) throw error;
    return data ?? [];
  }

  async sendMessage(userId: string, ticketId: string, dto: SendTicketMessageDto) {
    const { data: ticket } = await this.supabase.admin
      .from('support_tickets')
      .select('user_id, status')
      .eq('id', ticketId)
      .single();
    if (!ticket) throw new NotFoundException('Ticket not found');

    const staff = await this.isStaff(userId);
    if (!staff && ticket.user_id !== userId) {
      throw new ForbiddenException('Not your ticket');
    }

    const { data, error } = await this.supabase.admin
      .from('support_messages')
      .insert({
        ticket_id: ticketId,
        sender_id: userId,
        content: dto.content,
        is_staff: staff,
      })
      .select('*, sender:users(id, gamertag)')
      .single();

    if (error) throw error;

    // Notify the other party
    if (staff) {
      await this.supabase.admin.from('notifications').insert({
        target_user_id: ticket.user_id,
        title: 'Support Reply',
        message: `Staff replied to your ticket: ${dto.content.slice(0, 140)}`,
        is_read: false,
      });
    } else {
      const { data: admins } = await this.supabase.admin
        .from('users')
        .select('id')
        .in('role', ['superadmin', 'support', 'admin']);
      if (admins?.length) {
        await this.supabase.admin.from('notifications').insert(
          admins.map((a) => ({
            target_user_id: a.id,
            title: 'Support Message',
            message: `Player replied on ticket ${ticketId.slice(0, 8)}: ${dto.content.slice(0, 100)}`,
            is_read: false,
          })),
        );
      }
    }

    return data;
  }

  async updateTicketStatus(adminId: string, ticketId: string, status: string) {
    const allowed = ['open', 'resolved', 'closed'];
    if (!allowed.includes(status)) {
      throw new ForbiddenException('Invalid status');
    }

    const { data: ticket, error } = await this.supabase.admin
      .from('support_tickets')
      .update({ status })
      .eq('id', ticketId)
      .select('*, user:users(gamertag)')
      .single();
    if (error || !ticket) throw new NotFoundException('Ticket not found');

    if (ticket.user_id) {
      await this.supabase.admin.from('notifications').insert({
        target_user_id: ticket.user_id,
        title: `Ticket ${status}`,
        message: `Your support ticket "${ticket.subject}" is now ${status}.`,
        is_read: false,
      });
    }

    return ticket;
  }

  async getAllTickets() {
    const { data, error } = await this.supabase.admin
      .from('support_tickets')
      .select('*, user:users(gamertag)')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data ?? [];
  }
}
