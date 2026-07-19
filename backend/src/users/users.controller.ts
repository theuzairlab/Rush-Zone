import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { UpdateProfileDto } from './dto/user.dto';
import { SupabaseAuthGuard } from '../common/guards/supabase-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { AuthUser } from '../common/decorators/current-user.decorator';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('official')
  getOfficial() {
    return this.usersService.getOfficialAdmins();
  }

  @Get('gamertag/:tag')
  findByGamertag(@Param('tag') tag: string) {
    return this.usersService.findByGamertag(tag);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  @Patch('me')
  @UseGuards(SupabaseAuthGuard)
  updateMe(@CurrentUser() user: AuthUser, @Body() dto: UpdateProfileDto) {
    return this.usersService.updateProfile(user.id, dto);
  }

  @Post(':id/follow')
  @UseGuards(SupabaseAuthGuard)
  follow(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.usersService.follow(user.id, id);
  }
}
