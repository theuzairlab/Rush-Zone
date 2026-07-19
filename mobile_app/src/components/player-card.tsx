import { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Card } from '@/components/ui/card';
import { useRushTheme } from '@/providers/theme-provider';
import { Avatar } from '@/components/ui/avatar';
import { FontSize, Radius, Spacing, getGradientColors } from '@/constants/rush-theme';

type PlayerCardProps = {
  player: {
    gamertag: string;
    uid: string;
    mmr: number;
    rank: { name: string; tier: string; bg: string };
    stats: { earnings: number; winRate: number; matches: number };
  };
};

export function PlayerCard({ player }: PlayerCardProps) {
  const { colors } = useRushTheme();
  const progress = useSharedValue(0);
  const pct = ((player.mmr % 500) / 500) * 100;
  const nextRank = (Math.floor(player.mmr / 500) + 1) * 500;

  useEffect(() => {
    progress.value = withTiming(pct, { duration: 800 });
  }, [pct, progress]);

  const barStyle = useAnimatedStyle(() => ({
    width: `${progress.value}%`,
  }));

  return (
    <Card style={styles.wrap}>
      <View style={styles.top}>
        <Avatar label={player.gamertag} gradientCss={player.rank.bg} size="lg" />
        <View style={styles.info}>
          <Text style={[styles.name, { color: colors.text }]}>{player.gamertag}</Text>
          <Text style={[styles.uid, { color: colors.text3 }]}>{player.uid}</Text>
          <View style={[styles.rankBadge, { backgroundColor: colors.sparkSoft }]}>
            <Text style={[styles.rankText, { color: colors.spark }]}>
              {player.rank.name} {player.rank.tier}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.statsRow}>
        {[
          { label: 'MMR', value: String(player.mmr) },
          { label: 'Earnings', value: `${(player.stats.earnings / 1000).toFixed(1)}k`, accent: true },
          { label: 'Win Rate', value: `${player.stats.winRate}%` },
          { label: 'Matches', value: String(player.stats.matches) },
        ].map((s) => (
          <View key={s.label} style={styles.stat}>
            <Text style={[styles.statVal, { color: s.accent ? colors.spark : colors.text }]}>{s.value}</Text>
            <Text style={[styles.statLabel, { color: colors.text3 }]}>{s.label}</Text>
          </View>
        ))}
      </View>

      <View style={[styles.progressWrap, { borderTopColor: colors.border }]}>
        <View style={styles.progressLabels}>
          <Text style={[styles.progressLabel, { color: colors.text2 }]}>MMR Progress</Text>
          <Text style={{ color: colors.text3, fontSize: FontSize.xs }}>
            <Text style={{ color: colors.spark }}>{player.mmr}</Text> / {nextRank}
          </Text>
        </View>
        <View style={[styles.progressTrack, { backgroundColor: colors.bgInset }]}>
          <Animated.View style={[styles.progressFillWrap, barStyle]}>
            <LinearGradient
              colors={getGradientColors('linear-gradient(135deg, #FF6B2C, #FF8F47)')}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.progressFill}
            />
          </Animated.View>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  wrap: { marginHorizontal: Spacing.s5 },
  top: { flexDirection: 'row', gap: Spacing.s4, alignItems: 'center' },
  info: { flex: 1 },
  name: { fontSize: FontSize.xl, fontWeight: '800' },
  uid: { fontSize: FontSize.sm, marginTop: 2 },
  rankBadge: { alignSelf: 'flex-start', marginTop: Spacing.s2, paddingHorizontal: Spacing.s2, paddingVertical: 4, borderRadius: Radius.sm },
  rankText: { fontSize: FontSize.xs, fontWeight: '700' },
  statsRow: { flexDirection: 'row', marginTop: Spacing.s4, justifyContent: 'space-between' },
  stat: { alignItems: 'center', flex: 1 },
  statVal: { fontSize: FontSize.lg, fontWeight: '800' },
  statLabel: { fontSize: FontSize.xs, marginTop: 4, textTransform: 'uppercase' },
  progressWrap: { marginTop: Spacing.s4, paddingTop: Spacing.s4, borderTopWidth: 1 },
  progressLabels: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.s2 },
  progressLabel: { fontSize: FontSize.xs, fontWeight: '600' },
  progressTrack: { height: 6, borderRadius: Radius.full, overflow: 'hidden' },
  progressFillWrap: { height: '100%' },
  progressFill: { flex: 1, borderRadius: Radius.full },
});
