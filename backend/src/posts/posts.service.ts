import { ForbiddenException, Injectable } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';
import { CreatePostDto } from './dto/post.dto';

function mapPost(row: Record<string, unknown>, author?: Record<string, unknown>) {
  return {
    id: row.id,
    content: row.content,
    mediaUrl: row.media_url,
    likesCount: row.likes_count ?? 0,
    commentsCount: row.comments_count ?? 0,
    createdAt: row.created_at,
    author: author
      ? {
          id: author.id,
          gamertag: author.gamertag,
          isVerified: author.is_verified,
          isOfficial: author.is_official,
        }
      : undefined,
  };
}

@Injectable()
export class PostsService {
  constructor(private readonly supabase: SupabaseService) {}

  async findAll() {
    const { data, error } = await this.supabase.admin
      .from('posts')
      .select('*, author:users!posts_author_id_fkey(id, gamertag, is_verified, is_official)')
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) throw error;
    return (data ?? []).map((row) =>
      mapPost(row, row.author as Record<string, unknown>),
    );
  }

  async create(userId: string, dto: CreatePostDto) {
    const { data, error } = await this.supabase.admin
      .from('posts')
      .insert({
        author_id: userId,
        content: dto.content,
        media_url: dto.mediaUrl,
      })
      .select('*, author:users!posts_author_id_fkey(id, gamertag, is_verified, is_official)')
      .single();

    if (error) throw error;
    return mapPost(data, data.author as Record<string, unknown>);
  }

  async like(postId: string, userId: string) {
    const { error } = await this.supabase.admin
      .from('post_likes')
      .insert({ post_id: postId, user_id: userId });

    // Duplicate like — already liked
    if (error && (error.code === '23505' || error.message?.includes('duplicate'))) {
      return { success: true, alreadyLiked: true };
    }
    if (error) throw error;

    const { data: post } = await this.supabase.admin
      .from('posts')
      .select('likes_count')
      .eq('id', postId)
      .single();
    await this.supabase.admin
      .from('posts')
      .update({ likes_count: (post?.likes_count ?? 0) + 1 })
      .eq('id', postId);
    return { success: true };
  }

  async addComment(postId: string, userId: string, content: string) {
    const { data, error } = await this.supabase.admin
      .from('post_comments')
      .insert({ post_id: postId, author_id: userId, content })
      .select('*, author:users!post_comments_author_id_fkey(gamertag)')
      .single();
    if (error) throw error;
    const { data: post } = await this.supabase.admin.from('posts').select('comments_count').eq('id', postId).single();
    await this.supabase.admin.from('posts').update({ comments_count: (post?.comments_count ?? 0) + 1 }).eq('id', postId);
    return data;
  }

  async getComments(postId: string) {
    const { data, error } = await this.supabase.admin
      .from('post_comments')
      .select('*, author:users!post_comments_author_id_fkey(id, gamertag)')
      .eq('post_id', postId)
      .order('created_at', { ascending: true });
    if (error) throw error;
    return (data ?? []).map((c) => ({
      id: c.id,
      content: c.content,
      createdAt: c.created_at,
      author: c.author,
    }));
  }

  async deletePost(postId: string, userId: string, role: string) {
    const { data: post } = await this.supabase.admin
      .from('posts')
      .select('author_id')
      .eq('id', postId)
      .single();
    if (!post) return { success: false };
    const isAdmin = role === 'superadmin' || role === 'admin' || role === 'support';
    if (post.author_id !== userId && !isAdmin) {
      throw new ForbiddenException('Not allowed to delete this post');
    }
    await this.supabase.admin.from('posts').delete().eq('id', postId);
    return { success: true };
  }
}
