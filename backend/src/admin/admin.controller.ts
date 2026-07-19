import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { AdminService } from './admin.service';
import { AdminGuard } from '../common/guards/admin.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { AuthUser } from '../common/decorators/current-user.decorator';

@Controller('admin')
@UseGuards(AdminGuard)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('overview')
  overview() {
    return this.adminService.getOverview();
  }

  @Get('users')
  users() {
    return this.adminService.getUsers();
  }

  @Post('users/:id/penalty')
  issuePenalty(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body()
    body: { type: string; tier: string; reason: string; durationHours?: number },
  ) {
    return this.adminService.issuePenalty(user.id, id, body);
  }

  @Post('posts/:id/warn')
  warnPost(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body() body: { reason?: string },
  ) {
    return this.adminService.warnPostAuthor(user.id, id, body?.reason);
  }

  @Get('transactions/pending')
  pendingTransactions() {
    return this.adminService.getPendingTransactions();
  }

  @Get('transactions')
  transactions(@Query('status') status?: string) {
    return this.adminService.getTransactions(status);
  }

  @Patch('transactions/:id/approve')
  approveTransaction(@Param('id') id: string) {
    return this.adminService.approveTransaction(id);
  }

  @Patch('transactions/:id/reject')
  rejectTransaction(@Param('id') id: string) {
    return this.adminService.rejectTransaction(id);
  }

  @Get('posts')
  recentPosts() {
    return this.adminService.getRecentPosts();
  }

  @Patch('users/:id')
  updateUser(@Param('id') id: string, @Body() body: Record<string, unknown>) {
    return this.adminService.updateUser(id, body);
  }

  @Get('stats')
  stats(@CurrentUser() user: AuthUser) {
    return this.adminService.getPlatformStats(user.id);
  }
}
