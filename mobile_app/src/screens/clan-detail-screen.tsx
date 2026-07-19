import { useCallback, useEffect, useState } from 'react';
import { ScrollView, View, Text, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { api, Clan } from '@/lib/api/client';
import { toast } from '@/lib/notify';
import { useAuth } from '@/providers/auth-provider';
import { SafeBackButton } from '@/components/ui/safe-back-button';
import { useRushTheme } from '@/providers/theme-provider';
import { Card } from '@/components/ui/card';
import { FontSize, Radius, Spacing, getGradientColors } from '@/constants/rush-theme';

type ClanDetail = Clan & {
  members?: Array<{ user_id: string; role: string; user?: { gamertag: string; level: number } }>;
  myRole?: string;
};

export function ClanDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors } = useRushTheme();
  const { user } = useAuth();
  const [clan, setClan] = useState<ClanDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);

  const load = useCallback(async () => {
    if (!id) return;
    try {
      const data = await api.clan(id);
      const mine = await api.myClan().catch(() => null);
      setClan({
        ...data,
        myRole: mine?.id === data.id ? (mine.myRole ?? 'member') : undefined,
      });
    } catch {
      toast.error('Clan not found');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  const handleJoin = async () => {
    if (!clan || joining) return;
    setJoining(true);
    try {
      await api.joinClan(clan.id);
      toast.success(`Joined ${clan.name}!`);
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Could not join');
    } finally {
      setJoining(false);
    }
  };

  if (loading || !clan) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.bg }}>
        <ActivityIndicator color={colors.spark} />
      </View>
    );
  }

  const total = clan.wins + clan.losses;
  const winRate = total > 0 ? Math.round((clan.wins / total) * 100) : 0;
  const isMember = !!clan.myRole || clan.members?.some((m) => m.user_id === user?.id);
  const isLeader = clan.leaderId === user?.id;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }}>
      <LinearGradient colors={getGradientColors(clan.banner || 'linear-gradient(135deg, #1A1A1D, #FF6B2C)')} style={styles.banner}>
        <SafeBackButton />
        <Text style={styles.name}>{clan.name}</Text>
        <Text style={styles.tag}>[{clan.tag}]</Text>
      </LinearGradient>

      <View style={styles.stats}>
        {[
          { label: 'Members', value: clan.memberCount },
          { label: 'Win Rate', value: `${winRate}%` },
          { label: 'Wins', value: String(clan.wins) },
          { label: 'Rank', value: `#${clan.rank || '—'}` },
        ].map((s) => (
          <Card key={s.label} style={styles.stat}>
            <Text style={{ color: colors.spark, fontWeight: '900', fontSize: FontSize.lg }}>{s.value}</Text>
            <Text style={{ color: colors.text3, fontSize: FontSize.xs }}>{s.label}</Text>
          </Card>
        ))}
      </View>

      <Card style={{ margin: Spacing.s5 }}>
        <Text style={{ color: colors.text, lineHeight: 22 }}>{clan.description || 'Competitive clan.'}</Text>
      </Card>

      {(clan.members?.length ?? 0) > 0 && (
        <View style={{ paddingHorizontal: Spacing.s5, marginBottom: Spacing.s4 }}>
          <Text style={{ color: colors.text, fontWeight: '800', marginBottom: Spacing.s3 }}>Roster</Text>
          {clan.members!.map((m) => (
            <Card key={m.user_id} style={{ marginBottom: Spacing.s2 }}>
              <Text style={{ color: colors.text, fontWeight: '700' }}>{m.user?.gamertag ?? 'Player'}</Text>
              <Text style={{ color: colors.text3, fontSize: FontSize.xs }}>{m.role} · Lvl {m.user?.level ?? '—'}</Text>
            </Card>
          ))}
        </View>
      )}

      {!isMember && (
        <Pressable
          onPress={handleJoin}
          disabled={joining}
          style={[styles.btn, { backgroundColor: colors.spark, opacity: joining ? 0.6 : 1 }]}
        >
          <Text style={{ color: '#FFF', fontWeight: '800' }}>{joining ? 'Joining…' : 'Join Clan'}</Text>
        </Pressable>
      )}

      {isLeader && (
        <Pressable onPress={() => router.push(`/edit-clan/${clan.id}`)} style={[styles.btn, { borderColor: colors.spark, borderWidth: 1, backgroundColor: 'transparent' }]}>
          <Text style={{ color: colors.spark, fontWeight: '800' }}>Edit Clan</Text>
        </Pressable>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  banner: { paddingHorizontal: Spacing.s5, paddingBottom: Spacing.s5, minHeight: 160 },
  name: { color: '#FFF', fontSize: 28, fontWeight: '900', marginTop: Spacing.s3 },
  tag: { color: 'rgba(255,255,255,0.8)', fontWeight: '700', marginTop: 4 },
  stats: { flexDirection: 'row', flexWrap: 'wrap', padding: Spacing.s5, gap: Spacing.s2 },
  stat: { width: '47%', alignItems: 'center' },
  btn: { marginHorizontal: Spacing.s5, padding: Spacing.s4, borderRadius: Radius.md, alignItems: 'center', marginBottom: Spacing.s4 },
});
