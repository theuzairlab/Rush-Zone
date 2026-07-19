import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { MatchesService } from './matches.service';
import { CreateMatchDto, SendMessageDto } from './dto/match.dto';
import { SupabaseAuthGuard } from '../common/guards/supabase-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { AuthUser } from '../common/decorators/current-user.decorator';

@Controller('matches')
export class MatchesController {
  constructor(private readonly matchesService: MatchesService) {}

  @Get('open')
  findOpen() {
    return this.matchesService.findOpen();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.matchesService.findOne(id);
  }

  @Get(':id/messages')
  getMessages(@Param('id') id: string) {
    return this.matchesService.getMessages(id);
  }

  @Post()
  @UseGuards(SupabaseAuthGuard)
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateMatchDto) {
    return this.matchesService.create(user.id, dto);
  }

  @Post(':id/join')
  @UseGuards(SupabaseAuthGuard)
  join(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.matchesService.join(user.id, id);
  }

  @Post(':id/messages')
  @UseGuards(SupabaseAuthGuard)
  sendMessage(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body() dto: SendMessageDto,
  ) {
    return this.matchesService.sendMessage(user.id, id, dto);
  }
}
