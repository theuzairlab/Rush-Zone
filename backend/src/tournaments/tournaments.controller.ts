import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { TournamentsService } from './tournaments.service';
import {
  CreateTournamentDto,
  UpdateTournamentDto,
} from './dto/tournament.dto';
import { SupabaseAuthGuard } from '../common/guards/supabase-auth.guard';
import { AdminGuard } from '../common/guards/admin.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { AuthUser } from '../common/decorators/current-user.decorator';

@Controller('tournaments')
export class TournamentsController {
  constructor(private readonly tournamentsService: TournamentsService) {}

  @Get()
  findAll(@Query('status') status?: string) {
    return this.tournamentsService.findAll(status);
  }

  @Get('my/registrations')
  @UseGuards(SupabaseAuthGuard)
  myRegistrations(@CurrentUser() user: AuthUser) {
    return this.tournamentsService.myRegistrations(user.id);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.tournamentsService.findOne(id);
  }

  @Get(':id/registrations')
  @UseGuards(AdminGuard)
  listRegistrations(@Param('id') id: string) {
    return this.tournamentsService.listRegistrations(id);
  }

  @Get(':id/status')
  @UseGuards(SupabaseAuthGuard)
  findOneWithStatus(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.tournamentsService.findOne(id, user.id);
  }

  @Post()
  @UseGuards(AdminGuard)
  create(@Body() dto: CreateTournamentDto, @CurrentUser() user: AuthUser) {
    return this.tournamentsService.create(dto, user.id);
  }

  @Patch(':id')
  @UseGuards(AdminGuard)
  update(@Param('id') id: string, @Body() dto: UpdateTournamentDto) {
    return this.tournamentsService.update(id, dto);
  }

  @Post(':id/register')
  @UseGuards(SupabaseAuthGuard)
  register(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.tournamentsService.register(id, user.id);
  }
}
