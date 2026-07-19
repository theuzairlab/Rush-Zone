import { useRef, useState } from 'react';
import { ScrollView, View, Text, TextInput, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '@/providers/auth-provider';
import { useMatchMessages } from '@/hooks/use-match-messages';
import { toast } from '@/lib/notify';
import { useRushTheme } from '@/providers/theme-provider';
import { FontSize, Radius, Spacing } from '@/constants/rush-theme';

export function MatchChatScreen() {
  const { matchId } = useLocalSearchParams<{ matchId?: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useRushTheme();
  const { playerGamertag } = useAuth();
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<ScrollView>(null);
  const { messages, loading, send } = useMatchMessages(matchId);

  const handleSend = async () => {
    if (!message.trim()) return;
    setSending(true);
    try {
      await send(message);
      setMessage('');
      scrollRef.current?.scrollToEnd({ animated: true });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to send message');
    } finally {
      setSending(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={[styles.topbar, { borderBottomColor: colors.border, backgroundColor: colors.bgCard, paddingTop: Math.max(insets.top, 44) }]}>
        <Pressable onPress={() => router.back()} hitSlop={16} style={{ minHeight: 44, justifyContent: 'center' }}>
          <Text style={{ color: colors.spark, fontWeight: '700' }}>← Back</Text>
        </Pressable>
        <Text style={{ color: colors.text, fontWeight: '800' }}>Match Lobby</Text>
        <View style={{ width: 40 }} />
      </View>
      {loading ? (
        <ActivityIndicator color={colors.spark} style={{ marginTop: Spacing.s6 }} />
      ) : (
        <ScrollView ref={scrollRef} contentContainerStyle={{ padding: Spacing.s4 }}>
          {messages.length === 0 ? (
            <Text style={{ color: colors.text3, textAlign: 'center' }}>No messages yet. Say hi!</Text>
          ) : (
            messages.map((m) => {
              const sender = m.senderGamertag ?? 'system';
              const isSelf = sender === playerGamertag;
              return (
                <View
                  key={m.id}
                  style={[
                    styles.bubble,
                    {
                      backgroundColor: sender === 'system' ? colors.bgInset : colors.bgCard,
                      alignSelf: isSelf ? 'flex-end' : 'flex-start',
                    },
                  ]}
                >
                  <Text style={{ color: colors.text3, fontSize: FontSize.xs, marginBottom: 4 }}>{sender}</Text>
                  <Text style={{ color: colors.text }}>{m.content}</Text>
                </View>
              );
            })
          )}
        </ScrollView>
      )}
      <View style={[styles.inputRow, { borderTopColor: colors.border, backgroundColor: colors.bgCard }]}>
        <TextInput
          value={message}
          onChangeText={setMessage}
          placeholder="Type a message…"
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
  topbar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: Spacing.s4, paddingTop: Spacing.s8, borderBottomWidth: 1 },
  bubble: { maxWidth: '80%', padding: Spacing.s3, borderRadius: Radius.md, marginBottom: Spacing.s2 },
  inputRow: { flexDirection: 'row', gap: Spacing.s2, padding: Spacing.s3, borderTopWidth: 1 },
  send: { paddingHorizontal: Spacing.s4, paddingVertical: Spacing.s2, borderRadius: Radius.md, justifyContent: 'center' },
});
