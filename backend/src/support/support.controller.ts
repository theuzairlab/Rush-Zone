import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { SupportService } from './support.service';
import { CreateTicketDto, SendTicketMessageDto } from './dto/support.dto';
import { SupabaseAuthGuard } from '../common/guards/supabase-auth.guard';
import { AdminGuard } from '../common/guards/admin.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { AuthUser } from '../common/decorators/current-user.decorator';

@Controller('support')
export class SupportController {
  constructor(private readonly supportService: SupportService) {}

  @Get('tickets')
  @UseGuards(SupabaseAuthGuard)
  myTickets(@CurrentUser() user: AuthUser) {
    return this.supportService.getMyTickets(user.id);
  }

  @Post('tickets')
  @UseGuards(SupabaseAuthGuard)
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateTicketDto) {
    return this.supportService.createTicket(user.id, dto);
  }

  @Get('tickets/:id/messages')
  @UseGuards(SupabaseAuthGuard)
  messages(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.supportService.getMessages(id, user.id);
  }

  @Post('tickets/:id/messages')
  @UseGuards(SupabaseAuthGuard)
  sendMessage(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body() dto: SendTicketMessageDto,
  ) {
    return this.supportService.sendMessage(user.id, id, dto);
  }

  @Get('admin/tickets')
  @UseGuards(AdminGuard)
  allTickets() {
    return this.supportService.getAllTickets();
  }

  @Patch('admin/tickets/:id')
  @UseGuards(AdminGuard)
  updateStatus(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body('status') status: string,
  ) {
    return this.supportService.updateTicketStatus(user.id, id, status);
  }

  @Post('admin/tickets/:id/messages')
  @UseGuards(AdminGuard)
  adminReply(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body() dto: SendTicketMessageDto,
  ) {
    return this.supportService.sendMessage(user.id, id, dto);
  }
}
