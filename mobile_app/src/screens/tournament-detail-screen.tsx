import { useCallback, useEffect, useState } from 'react';
import { ScrollView, View, Text, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { formatFC, formatTimeLeft } from '@/lib/data/mock';
import { api, Tournament } from '@/lib/api/client';
import { toast } from '@/lib/notify';
import { useBalance } from '@/providers/balance-provider';
import { useAuth } from '@/providers/auth-provider';
import { useRushTheme } from '@/providers/theme-provider';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { SafeBackButton } from '@/components/ui/safe-back-button';
import { FontSize, Radius, Spacing, getGradientColors } from '@/constants/rush-theme';

type TournamentView = Tournament & { isRegistered?: boolean };

export function TournamentDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors } = useRushTheme();
  const { refreshBalance } = useBalance();
  const { refreshUser } = useAuth();
  const [tournament, setTournament] = useState<TournamentView | null>(null);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);

  const load = useCallback(async () => {
    if (!id) return;
    try {
      const data = await api.tournamentStatus(id);
      setTournament(data);
    } catch {
      try {
        const data = await api.tournament(id);
        setTournament(data);
      } catch {
        toast.error('Tournament not found');
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  if (loading || !tournament) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.bg }}>
        <ActivityIndicator color={colors.spark} />
      </View>
    );
  }

  const pct = Math.min(100, (tournament.slots.filled / Math.max(1, tournament.slots.total)) * 100);
  const registered = !!tournament.isRegistered;

  const handleRegister = async () => {
    if (registered) {
      toast.info('You are already registered for this tournament');
      return;
    }
    if (tournament.status === 'live') {
      router.push('/challenge');
      return;
    }
    setRegistering(true);
    try {
      const updated = await api.registerTournament(tournament.id);
      setTournament(updated as TournamentView);
      await refreshBalance();
      await refreshUser();
      toast.success(`Registered! ${tournament.entryFee} FC deducted from wallet`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Registration failed');
    } finally {
      setRegistering(false);
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }}>
      <LinearGradient colors={getGradientColors(tournament.banner)} style={styles.banner}>
        <SafeBackButton />
        <Text style={styles.bannerTitle}>{tournament.name}</Text>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
          {tournament.status === 'live' && <Badge label="LIVE" variant="live" />}
          {registered && <Badge label="REGISTERED" />}
        </View>
      </LinearGradient>

      <View style={styles.grid}>
        {[
          { label: 'Prize Pool', value: `${formatFC(tournament.prizePool)} FC` },
          { label: 'Entry Fee', value: `${tournament.entryFee} FC` },
          { label: 'Slots', value: `${tournament.slots.filled}/${tournament.slots.total}` },
          { label: 'Starts', value: formatTimeLeft(tournament.startTime) },
        ].map((item) => (
          <Card key={item.label} style={styles.gridItem}>
            <Text style={{ color: colors.text3, fontSize: FontSize.xs }}>{item.label}</Text>
            <Text style={{ color: colors.text, fontWeight: '800', marginTop: 4 }}>{item.value}</Text>
          </Card>
        ))}
      </View>

      <Card style={{ margin: Spacing.s5 }}>
        <Text style={{ color: colors.text2, marginBottom: Spacing.s2 }}>Registration Progress</Text>
        <View style={[styles.bar, { backgroundColor: colors.bgInset }]}>
          <View style={[styles.barFill, { width: `${pct}%`, backgroundColor: colors.spark }]} />
        </View>
        {registered ? (
          <Text style={{ color: colors.green, fontWeight: '700', marginTop: Spacing.s3 }}>
            ✓ You are registered for this tournament
          </Text>
        ) : null}
      </Card>

      <Pressable
        onPress={handleRegister}
        disabled={registering || registered}
        style={[
          styles.cta,
          {
            backgroundColor: registered ? colors.bgInset : colors.spark,
            opacity: registering ? 0.6 : 1,
            borderWidth: registered ? 1 : 0,
            borderColor: colors.border,
          },
        ]}
      >
        <Text style={[styles.ctaText, { color: registered ? colors.text2 : '#FFF' }]}>
          {registering
            ? 'Registering…'
            : registered
              ? 'Already Registered'
              : tournament.status === 'live'
                ? 'Enter Match Lobby'
                : `Register · ${tournament.entryFee} FC`}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  banner: { paddingHorizontal: Spacing.s5, paddingBottom: Spacing.s5, minHeight: 180 },
  bannerTitle: { color: '#FFF', fontSize: FontSize.xxl, fontWeight: '900', marginTop: Spacing.s3 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', padding: Spacing.s5, gap: Spacing.s2 },
  gridItem: { width: '47%' },
  bar: { height: 8, borderRadius: Radius.full, overflow: 'hidden' },
  barFill: { height: '100%' },
  cta: { margin: Spacing.s5, padding: Spacing.s4, borderRadius: Radius.md },
  ctaText: { textAlign: 'center', fontWeight: '800', textTransform: 'uppercase' },
});
