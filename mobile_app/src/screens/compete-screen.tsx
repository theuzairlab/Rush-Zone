import { useMemo, useState } from 'react';
import { View, TextInput, Pressable, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { useTournaments } from '@/hooks/use-tournaments';
import { TournamentCard } from '@/components/tournament-card';
import { SectionHeader } from '@/components/ui/section-header';
import { Badge } from '@/components/ui/badge';
import { Screen } from '@/components/ui/screen';
import { useRushTheme } from '@/providers/theme-provider';
import { FontSize, Radius, Spacing } from '@/constants/rush-theme';

const FILTERS = ['all', 'ranked', 'open', 'squad', 'solo', 'duo'] as const;

export function CompeteScreen() {
  const { colors } = useRushTheme();
  const { tournaments, loading, refresh } = useTournaments();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('all');
  const [query, setQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const live = tournaments.filter((t) => t.status === 'live');
  const upcoming = useMemo(() => {
    let list = tournaments.filter((t) => t.status === 'upcoming' || t.status === 'open');
    if (filter !== 'all') list = list.filter((t) => t.type?.toLowerCase() === filter);
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.map?.toLowerCase().includes(q) ||
          t.mode?.toLowerCase().includes(q),
      );
    }
    return list;
  }, [tournaments, filter, query]);

  const onRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  return (
    <Screen refreshing={refreshing} onRefresh={onRefresh}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Compete</Text>
        <Text style={[styles.sub, { color: colors.text2 }]}>
          Find your next tournament and rise through the ranks
        </Text>
      </View>

      <View style={[styles.search, { backgroundColor: colors.bgInset, borderColor: colors.border }]}>
        <TextInput
          placeholder="Search tournaments..."
          placeholderTextColor={colors.text3}
          value={query}
          onChangeText={setQuery}
          style={[styles.searchInput, { color: colors.text }]}
        />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabs}>
        {FILTERS.map((f) => (
          <Pressable
            key={f}
            onPress={() => setFilter(f)}
            style={[
              styles.tab,
              {
                backgroundColor: filter === f ? colors.sparkSoft : colors.bgCard,
                borderColor: filter === f ? colors.spark : colors.border,
              },
            ]}
          >
            <Text style={{ color: filter === f ? colors.spark : colors.text2, fontWeight: '700', fontSize: FontSize.sm, textTransform: 'capitalize' }}>
              {f}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {loading && tournaments.length === 0 ? (
        <ActivityIndicator color={colors.spark} style={{ marginTop: Spacing.s6 }} />
      ) : null}

      {live.length > 0 && (
        <View style={styles.section}>
          <SectionHeader title="Live Now" badge={<Badge label="LIVE" variant="live" />} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hScroll}>
            {live.map((t) => (
              <TournamentCard key={t.id} tournament={t} variant="featured" />
            ))}
          </ScrollView>
        </View>
      )}

      <View style={styles.section}>
        <SectionHeader title="Upcoming" actionLabel={`${upcoming.length} tournaments`} />
        <View style={styles.grid}>
          {upcoming.length === 0 ? (
            <Text style={{ color: colors.text3, paddingHorizontal: Spacing.s5 }}>No tournaments match your filters</Text>
          ) : (
            upcoming.map((t) => (
              <TournamentCard key={t.id} tournament={t} variant="compact" />
            ))
          )}
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: Spacing.s5, marginBottom: Spacing.s3 },
  title: { fontSize: 28, fontWeight: '900' },
  sub: { fontSize: FontSize.md, marginTop: Spacing.s2, lineHeight: 22 },
  search: { marginHorizontal: Spacing.s5, borderRadius: Radius.md, borderWidth: 1, paddingHorizontal: Spacing.s4, marginBottom: Spacing.s4 },
  searchInput: { paddingVertical: Spacing.s3, fontSize: FontSize.md },
  tabs: { paddingHorizontal: Spacing.s5, gap: Spacing.s2, marginBottom: Spacing.s4 },
  tab: { paddingHorizontal: Spacing.s4, paddingVertical: Spacing.s2, borderRadius: Radius.full, borderWidth: 1 },
  section: { marginTop: Spacing.s4 },
  hScroll: { paddingHorizontal: Spacing.s5, gap: Spacing.s3 },
  grid: { paddingHorizontal: Spacing.s5, gap: Spacing.s3 },
});
