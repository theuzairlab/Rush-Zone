import { useState } from 'react';
import { ScrollView, View, Text, Pressable, TextInput, StyleSheet, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { formatFC } from '@/lib/data/mock';
import { api } from '@/lib/api/client';
import { toast } from '@/lib/notify';
import { useBalance } from '@/providers/balance-provider';
import { useOpenMatches } from '@/hooks/use-open-matches';
import { SafeBackButton } from '@/components/ui/safe-back-button';
import { useRushTheme } from '@/providers/theme-provider';
import { FontSize, Radius, Spacing } from '@/constants/rush-theme';
import { LinearGradient } from 'expo-linear-gradient';

export function ChallengeScreen() {
  const router = useRouter();
  const { colors } = useRushTheme();
  const { balance, refreshBalance } = useBalance();
  const { matches, loading, refresh } = useOpenMatches();
  const [amount, setAmount] = useState('500');
  const [creating, setCreating] = useState(false);

  const handleCreate = async () => {
    const stake = parseInt(amount || '0', 10);
    if (!stake || stake > balance) {
      toast.error('Invalid stake amount or insufficient balance');
      return;
    }
    setCreating(true);
    try {
      const match = await api.createMatch(stake);
      await refreshBalance();
      await refresh();
      toast.success(`Challenge broadcast for ${stake} FC`);
      router.push(`/match-chat?matchId=${match.id}`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to create challenge');
    } finally {
      setCreating(false);
    }
  };

  const handleJoin = async (matchId: string) => {
    try {
      await api.joinMatch(matchId);
      await refreshBalance();
      toast.success('Joined match lobby');
      router.push(`/match-chat?matchId=${matchId}`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to join match');
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }}>
      <LinearGradient colors={['rgba(255,107,44,0.2)', colors.bg]} style={styles.hero}>
        <SafeBackButton light={false} />
        <Text style={[styles.heroTitle, { color: colors.text }]}>1v1 ARENA</Text>
        <Text style={{ color: colors.text2, textAlign: 'center' }}>Put your FC where your mouth is.</Text>
      </LinearGradient>

      <View style={[styles.card, { backgroundColor: colors.bgCard, borderColor: colors.spark }]}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>Set Your Bounty</Text>
        <TextInput
          keyboardType="numeric"
          value={amount}
          onChangeText={setAmount}
          style={[styles.amountInput, { color: colors.spark }]}
        />
        <Text style={{ color: colors.text3, textAlign: 'center' }}>Available: {formatFC(balance)} FC</Text>
        <Pressable
          onPress={handleCreate}
          disabled={creating}
          style={[styles.btn, { backgroundColor: colors.spark, opacity: creating ? 0.6 : 1 }]}
        >
          <Text style={styles.btnText}>{creating ? 'Creating…' : 'Broadcast Challenge'}</Text>
        </Pressable>
      </View>

      <Text style={[styles.section, { color: colors.text }]}>Live Bounties</Text>
      {loading ? (
        <ActivityIndicator color={colors.spark} style={{ marginVertical: Spacing.s4 }} />
      ) : matches.length === 0 ? (
        <Text style={{ color: colors.text3, textAlign: 'center', padding: Spacing.s5 }}>No open challenges right now.</Text>
      ) : (
        matches.map((c) => (
          <Pressable
            key={c.id}
            onPress={() => handleJoin(c.id)}
            style={[styles.bounty, { backgroundColor: colors.bgCard, borderColor: colors.border }]}
          >
            <View>
              <Text style={{ color: colors.text, fontWeight: '800' }}>{c.player1?.gamertag ?? 'Player'}</Text>
              <Text style={{ color: colors.text3, fontSize: FontSize.xs }}>MMR {c.player1?.mmr ?? '—'}</Text>
            </View>
            <Text style={{ color: colors.spark, fontWeight: '900' }}>{c.stake_amount} FC</Text>
          </Pressable>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  hero: { padding: Spacing.s5, paddingTop: Spacing.s8, alignItems: 'center' },
  back: { alignSelf: 'flex-start', marginBottom: Spacing.s4 },
  heroTitle: { fontSize: 36, fontWeight: '900', letterSpacing: 2, marginVertical: Spacing.s3 },
  card: { margin: Spacing.s5, padding: Spacing.s5, borderRadius: Radius.lg, borderWidth: 1 },
  cardTitle: { textAlign: 'center', fontWeight: '800', fontSize: FontSize.lg, marginBottom: Spacing.s4 },
  amountInput: { fontSize: 48, fontWeight: '900', textAlign: 'center', marginVertical: Spacing.s4 },
  btn: { marginTop: Spacing.s4, padding: Spacing.s4, borderRadius: Radius.md },
  btnText: { color: '#FFF', textAlign: 'center', fontWeight: '800', textTransform: 'uppercase' },
  section: { fontSize: FontSize.xl, fontWeight: '800', paddingHorizontal: Spacing.s5, marginBottom: Spacing.s3 },
  bounty: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginHorizontal: Spacing.s5, marginBottom: Spacing.s3, padding: Spacing.s4, borderRadius: Radius.md, borderWidth: 1 },
});
