import { useEffect, useState, useCallback } from 'react';
import { api } from '@/lib/api/client';

export type PostView = {
  id: string;
  content: string;
  mediaUrl?: string | null;
  time?: string;
  likes: number;
  comments: number;
  author: {
    id?: string;
    name: string;
    is_official?: boolean;
    rank?: { bg: string };
  };
};

export function usePosts() {
  const [posts, setPosts] = useState<PostView[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const data = await api.posts();
      setPosts(
        data.map((p) => ({
          id: p.id,
          content: p.content,
          mediaUrl: p.mediaUrl,
          time: new Date(p.createdAt).toLocaleDateString(),
          likes: p.likesCount,
          comments: p.commentsCount,
          author: {
            id: p.author?.id,
            name: p.author?.gamertag ?? 'Player',
            is_official: p.author?.isOfficial,
          },
        })),
      );
    } catch {
      setPosts([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { posts, loading, refresh };
}
