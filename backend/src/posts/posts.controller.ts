import { Body, Controller, Delete, Get, Param, Post, UseGuards } from '@nestjs/common';
import { PostsService } from './posts.service';
import { CreatePostDto } from './dto/post.dto';
import { SupabaseAuthGuard } from '../common/guards/supabase-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { AuthUser } from '../common/decorators/current-user.decorator';

@Controller('posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @Get()
  findAll() {
    return this.postsService.findAll();
  }

  @Post()
  @UseGuards(SupabaseAuthGuard)
  create(@CurrentUser() user: AuthUser, @Body() dto: CreatePostDto) {
    return this.postsService.create(user.id, dto);
  }

  @Post(':id/like')
  @UseGuards(SupabaseAuthGuard)
  like(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.postsService.like(id, user.id);
  }

  @Post(':id/comments')
  @UseGuards(SupabaseAuthGuard)
  comment(@CurrentUser() user: AuthUser, @Param('id') id: string, @Body('content') content: string) {
    return this.postsService.addComment(id, user.id, content);
  }

  @Get(':id/comments')
  getComments(@Param('id') id: string) {
    return this.postsService.getComments(id);
  }

  @Delete(':id')
  @UseGuards(SupabaseAuthGuard)
  remove(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.postsService.deletePost(id, user.id, user.role ?? 'player');
  }
}
