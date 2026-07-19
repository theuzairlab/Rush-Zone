import { useEffect, useRef, useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { api } from '@/lib/api/client';
import { toast } from '@/lib/notify';
import { subscribeToTable } from '@/lib/realtime';
import { useAuth } from '@/providers/auth-provider';
import { useRushTheme } from '@/providers/theme-provider';
import { FontSize, Radius, Spacing } from '@/constants/rush-theme';

export function SupportChatScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useRushTheme();
  const { playerGamertag } = useAuth();
  const [message, setMessage] = useState('');
  const [ticketId, setTicketId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Array<{ id: string; content: string; sender?: string; isStaff: boolean }>>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<ScrollView>(null);

  const loadMessages = async (id: string) => {
    const data = await api.supportMessages(id);
    setMessages(
      data.map((m) => ({
        id: m.id,
        content: m.content,
        sender: m.is_staff ? 'Support Agent' : m.sender?.gamertag,
        isStaff: m.is_staff,
      })),
    );
  };

  useEffect(() => {
    (async () => {
      try {
        const tickets = await api.supportTickets();
        if (tickets.length > 0) {
          const open = tickets.find((t) => t.status === 'open') ?? tickets[0];
          setTicketId(open.id);
          await loadMessages(open.id);
        }
      } catch {
        // user may not be logged in
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    if (!ticketId) return;
    let unsubscribe = () => {};
    subscribeToTable(`support-${ticketId}`, 'support_messages', {
      event: 'INSERT',
      filter: `ticket_id=eq.${ticketId}`,
      onChange: () => loadMessages(ticketId),
    }).then((fn) => {
      unsubscribe = fn;
    });
    return () => unsubscribe();
  }, [ticketId]);

  const handleSend = async () => {
    if (!message.trim()) return;
    setSending(true);
    try {
      const isNew = !ticketId;
      let id = ticketId;
      if (!id) {
        const ticket = await api.createSupportTicket('Support Request', message.trim(), 'general');
        id = ticket.id;
        setTicketId(id);
      } else {
        await api.sendSupportMessage(id, message.trim());
      }
      setMessage('');
      if (id) await loadMessages(id);
      scrollRef.current?.scrollToEnd({ animated: true });
      toast.success(isNew ? 'Support ticket created' : 'Message sent');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to send message');
    } finally {
      setSending(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={[styles.topbar, { backgroundColor: colors.bgCard, borderBottomColor: colors.border, paddingTop: Math.max(insets.top, 44) }]}>
        <Pressable onPress={() => router.back()} hitSlop={16} style={{ minHeight: 44, justifyContent: 'center' }}>
          <Text style={{ color: colors.spark, fontWeight: '700' }}>← Back</Text>
        </Pressable>
        <Text style={{ color: colors.text, fontWeight: '800' }}>Support</Text>
        <View style={{ width: 40 }} />
      </View>
      {loading ? (
        <ActivityIndicator color={colors.spark} style={{ marginTop: Spacing.s6 }} />
      ) : (
        <ScrollView ref={scrollRef} contentContainerStyle={{ padding: Spacing.s4 }}>
          {messages.length === 0 ? (
            <View style={[styles.bubble, { backgroundColor: colors.bgCard }]}>
              <Text style={{ color: colors.text3, fontSize: FontSize.xs }}>Support Agent</Text>
              <Text style={{ color: colors.text, marginTop: 4 }}>Hi {playerGamertag}! How can we help you today?</Text>
            </View>
          ) : (
            messages.map((m) => (
              <View
                key={m.id}
                style={[
                  styles.bubble,
                  {
                    backgroundColor: m.isStaff ? colors.bgCard : colors.bgInset,
                    alignSelf: m.isStaff ? 'flex-start' : 'flex-end',
                  },
                ]}
              >
                <Text style={{ color: colors.text3, fontSize: FontSize.xs }}>{m.sender ?? 'You'}</Text>
                <Text style={{ color: colors.text, marginTop: 4 }}>{m.content}</Text>
              </View>
            ))
          )}
        </ScrollView>
      )}
      <View style={[styles.inputRow, { backgroundColor: colors.bgCard, borderTopColor: colors.border }]}>
        <TextInput
          value={message}
          onChangeText={setMessage}
          placeholder="Describe your issue…"
          placeholderTextColor={colors.text3}
          style={{ flex: 1, color: colors.text }}
        />
        <Pressable
          onPress={handleSend}
          disabled={sending}
          style={[styles.send, { backgroundColor: colors.spark, opacity: sending ? 0.6 : 1 }]}
        >
          <Text style={{ color: '#FFF', fontWeight: '800' }}>Send</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  topbar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: Spacing.s4, paddingTop: Spacing.s8, borderBottomWidth: 1 },
  bubble: { padding: Spacing.s4, borderRadius: Radius.md, maxWidth: '85%', marginBottom: Spacing.s2 },
  inputRow: { flexDirection: 'row', gap: Spacing.s2, padding: Spacing.s3, borderTopWidth: 1 },
  send: { paddingHorizontal: Spacing.s4, paddingVertical: Spacing.s2, borderRadius: Radius.md, justifyContent: 'center' },
});
