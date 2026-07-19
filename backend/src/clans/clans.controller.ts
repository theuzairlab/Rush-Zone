import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ClansService } from './clans.service';
import { CreateClanDto, UpdateClanDto } from './dto/clan.dto';
import { SupabaseAuthGuard } from '../common/guards/supabase-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { AuthUser } from '../common/decorators/current-user.decorator';

@Controller('clans')
export class ClansController {
  constructor(private readonly clansService: ClansService) {}

  @Get()
  findAll() {
    return this.clansService.findAll();
  }

  @Get('me')
  @UseGuards(SupabaseAuthGuard)
  myClan(@CurrentUser() user: AuthUser) {
    return this.clansService.getMyClan(user.id);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.clansService.findOne(id);
  }

  @Post()
  @UseGuards(SupabaseAuthGuard)
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateClanDto) {
    return this.clansService.create(user.id, dto);
  }

  @Post(':id/join')
  @UseGuards(SupabaseAuthGuard)
  join(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.clansService.join(user.id, id);
  }

  @Patch(':id')
  @UseGuards(SupabaseAuthGuard)
  update(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body() dto: UpdateClanDto,
  ) {
    return this.clansService.update(id, user.id, dto);
  }
}
