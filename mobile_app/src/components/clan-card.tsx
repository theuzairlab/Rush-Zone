import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useRushTheme } from '@/providers/theme-provider';
import { FontSize, Radius, Spacing, getGradientColors } from '@/constants/rush-theme';

type Clan = {
  id: string;
  name: string;
  tag: string;
  members: number;
  winRate: number;
  activeWar?: boolean;
  logo?: string;
  banner?: string;
};

export function ClanCard({ clan, rank }: { clan: Clan; rank?: number }) {
  const router = useRouter();
  const { colors } = useRushTheme();
  const grad = getGradientColors(clan.banner ?? 'linear-gradient(135deg, #1A1A1D, #FF6B2C)');

  return (
    <Pressable onPress={() => router.push(`/clan/${clan.id}`)}>
      <Card style={styles.card}>
        <View style={styles.row}>
          <LinearGradient colors={grad} style={styles.logo}>
            <Text style={styles.logoText}>{clan.tag.slice(0, 2)}</Text>
          </LinearGradient>
          <View style={styles.info}>
            <Text style={[styles.name, { color: colors.text }]}>{clan.name}</Text>
            <Text style={[styles.tag, { color: colors.text3 }]}>[{clan.tag}] • {clan.members} members</Text>
          </View>
          {rank != null && <Text style={[styles.rank, { color: colors.spark }]}>#{rank}</Text>}
        </View>
        <View style={styles.footer}>
          <Text style={[styles.stat, { color: colors.text2 }]}>{clan.winRate}% WR</Text>
          {clan.activeWar && <Badge label="AT WAR" variant="live" />}
        </View>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: Spacing.s3 },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s3 },
  logo: { width: 44, height: 44, borderRadius: Radius.sm, alignItems: 'center', justifyContent: 'center' },
  logoText: { color: '#FFF', fontWeight: '900', fontSize: FontSize.sm },
  info: { flex: 1 },
  name: { fontWeight: '800', fontSize: FontSize.md },
  tag: { fontSize: FontSize.xs, marginTop: 2 },
  rank: { fontWeight: '900', fontSize: FontSize.lg },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: Spacing.s3 },
  stat: { fontSize: FontSize.sm, fontWeight: '600' },
});
