import { useCallback, useEffect, useState } from 'react';
import { ScrollView, View, Text, Pressable, ActivityIndicator, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { api, Tournament } from '@/lib/api/client';
import { toast } from '@/lib/notify';
import { SafeBackButton } from '@/components/ui/safe-back-button';
import { useRushTheme } from '@/providers/theme-provider';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { FontSize, Spacing } from '@/constants/rush-theme';

export function LiveMatchScreen() {
  const router = useRouter();
  const { colors } = useRushTheme();
  const [live, setLive] = useState<Tournament[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await api.tournaments('live');
      setLive(data);
    } catch {
      setLive([]);
      toast.error('Could not load live matches');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.spark} />}
    >
      <View style={{ paddingHorizontal: Spacing.s5 }}>
        <SafeBackButton light={false} />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.s2, marginTop: Spacing.s2 }}>
          <Text style={{ color: colors.text, fontSize: FontSize.xxl, fontWeight: '900' }}>Live Match</Text>
          <Badge label="LIVE" variant="live" />
        </View>
      </View>

      {loading ? (
        <ActivityIndicator color={colors.spark} style={{ marginTop: Spacing.s6 }} />
      ) : live.length === 0 ? (
        <Card style={{ margin: Spacing.s5 }}>
          <Text style={{ color: colors.text3, textAlign: 'center' }}>No live tournaments right now</Text>
          <Pressable onPress={() => router.push('/(tabs)/compete')} style={{ marginTop: Spacing.s4 }}>
            <Text style={{ color: colors.spark, textAlign: 'center', fontWeight: '800' }}>Browse Compete →</Text>
          </Pressable>
        </Card>
      ) : (
        live.map((t) => (
          <Pressable key={t.id} onPress={() => router.push(`/tournament/${t.id}`)}>
            <Card style={{ margin: Spacing.s5, marginBottom: 0 }}>
              <Text style={{ color: colors.text, fontWeight: '800', fontSize: FontSize.lg }}>{t.name}</Text>
              <Text style={{ color: colors.text2, marginTop: Spacing.s2 }}>
                {t.mode} • {t.map} • {t.slots.filled}/{t.slots.total} players
              </Text>
              <Text style={{ color: colors.spark, marginTop: Spacing.s3, fontWeight: '800' }}>
                Prize {t.prizePool.toLocaleString()} FC
              </Text>
            </Card>
          </Pressable>
        ))
      )}
    </ScrollView>
  );
}
