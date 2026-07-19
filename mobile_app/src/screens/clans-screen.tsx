import { useState } from 'react';
import { View, Text, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useClans } from '@/hooks/use-clans';
import { api } from '@/lib/api/client';
import { toast } from '@/lib/notify';
import { ClanCard } from '@/components/clan-card';
import { SectionHeader } from '@/components/ui/section-header';
import { Card } from '@/components/ui/card';
import { Screen } from '@/components/ui/screen';
import { useRushTheme } from '@/providers/theme-provider';
import { FontSize, Spacing } from '@/constants/rush-theme';

export function ClansScreen() {
  const router = useRouter();
  const { colors } = useRushTheme();
  const { clans, myClan, loading, refresh } = useClans();
  const [refreshing, setRefreshing] = useState(false);
  const [joining, setJoining] = useState<string | null>(null);

  const onRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  const handleJoin = async (id: string) => {
    if (joining) return;
    setJoining(id);
    try {
      await api.joinClan(id);
      toast.success('Joined clan!');
      await refresh();
      router.push(`/clan/${id}`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Could not join clan');
    } finally {
      setJoining(null);
    }
  };

  return (
    <Screen refreshing={refreshing} onRefresh={onRefresh}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Clans</Text>
        <Pressable
          onPress={() => router.push('/create-clan')}
          style={[styles.createBtn, { backgroundColor: colors.spark }]}
        >
          <Text style={styles.createText}>+ Create</Text>
        </Pressable>
      </View>

      {myClan ? (
        <Pressable onPress={() => router.push(`/clan/${myClan.id}`)}>
          <Card premium style={styles.myClan}>
            <Text style={[styles.myClanTitle, { color: colors.text }]}>{myClan.name}</Text>
            <Text style={{ color: colors.text3 }}>[{myClan.tag}] • Your squad · {myClan.members} members</Text>
          </Card>
        </Pressable>
      ) : (
        <Card style={styles.myClan}>
          <Text style={{ color: colors.text2, textAlign: 'center' }}>
            {loading ? 'Loading…' : 'Join or create a clan to unlock wars and rewards'}
          </Text>
        </Card>
      )}

      <SectionHeader title="Leaderboard" />
      <View style={{ paddingHorizontal: Spacing.s5 }}>
        {clans.length === 0 && !loading ? (
          <Text style={{ color: colors.text3, textAlign: 'center', padding: Spacing.s4 }}>
            No clans yet — be the first to create one!
          </Text>
        ) : (
          clans.map((c, i) => (
            <View key={c.id} style={{ marginBottom: Spacing.s2 }}>
              <ClanCard clan={c} rank={i + 1} />
              {!myClan ? (
                <Pressable
                  onPress={() => handleJoin(c.id)}
                  disabled={joining === c.id}
                  style={[styles.joinBtn, { borderColor: colors.spark, opacity: joining === c.id ? 0.6 : 1 }]}
                >
                  {joining === c.id ? (
                    <ActivityIndicator color={colors.spark} size="small" />
                  ) : (
                    <Text style={{ color: colors.spark, fontWeight: '800', fontSize: FontSize.sm }}>Join Clan</Text>
                  )}
                </Pressable>
              ) : null}
            </View>
          ))
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.s5, marginBottom: Spacing.s3 },
  title: { fontSize: 28, fontWeight: '900' },
  createBtn: { paddingHorizontal: Spacing.s4, paddingVertical: Spacing.s2, borderRadius: 8, minHeight: 40, justifyContent: 'center' },
  createText: { color: '#FFF', fontWeight: '800', fontSize: FontSize.sm },
  myClan: { marginHorizontal: Spacing.s5, marginBottom: Spacing.s6 },
  myClanTitle: { fontSize: FontSize.xl, fontWeight: '800', marginBottom: 4 },
  joinBtn: { marginTop: 6, padding: Spacing.s2, borderRadius: 8, borderWidth: 1, alignItems: 'center' },
});
