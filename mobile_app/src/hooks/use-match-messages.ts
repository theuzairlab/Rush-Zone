import { useCallback, useEffect, useState } from 'react';
import { api } from '@/lib/api/client';
import { subscribeToTable } from '@/lib/realtime';

export type MatchMessage = {
  id: string;
  content: string;
  senderGamertag?: string;
  createdAt: string;
};

export function useMatchMessages(matchId: string | undefined) {
  const [messages, setMessages] = useState<MatchMessage[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!matchId) return;
    try {
      const data = await api.matchMessages(matchId);
      setMessages(data);
    } catch {
      setMessages([]);
    } finally {
      setLoading(false);
    }
  }, [matchId]);

  useEffect(() => {
    if (!matchId) return;

    refresh();
    let unsubscribe = () => {};

    subscribeToTable(`match-chat-${matchId}`, 'match_messages', {
      event: 'INSERT',
      filter: `match_id=eq.${matchId}`,
      onChange: () => {
        refresh();
      },
    }).then((fn) => {
      unsubscribe = fn;
    });

    return () => unsubscribe();
  }, [matchId, refresh]);

  const send = async (content: string) => {
    if (!matchId || !content.trim()) return;
    await api.sendMatchMessage(matchId, content.trim());
  };

  return { messages, loading, refresh, send };
}
