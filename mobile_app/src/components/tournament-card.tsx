import { View, Text, Pressable, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Clock, MapPin, Users } from 'lucide-react-native';
import { formatFC, formatTimeLeft } from '@/lib/data/mock';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useRushTheme } from '@/providers/theme-provider';
import { FontSize, Radius, Spacing, getGradientColors } from '@/constants/rush-theme';

type Tournament = {
  id: string;
  name: string;
  mode: string;
  map: string;
  type: string;
  entryFee: number;
  prizePool: number;
  banner: string;
  status: string;
  startTime: string;
  slots: { filled: number; total: number };
  isRegistered?: boolean;
};

type Props = {
  tournament: Tournament;
  variant?: 'featured' | 'compact';
};

export function TournamentCard({ tournament, variant = 'featured' }: Props) {
  const router = useRouter();
  const { colors } = useRushTheme();
  const isLive = tournament.status === 'live';
  const slotsPercent = (tournament.slots.filled / tournament.slots.total) * 100;
  const timeText = isLive ? 'LIVE NOW' : formatTimeLeft(tournament.startTime);
  const bannerColors = getGradientColors(tournament.banner || 'linear-gradient(135deg, #FF6B2C, #7900ff)');

  return (
    <Pressable onPress={() => router.push(`/tournament/${tournament.id}`)}>
      <Card style={variant === 'compact' ? styles.compact : styles.card}>
        <LinearGradient colors={bannerColors} style={styles.banner}>
          <View style={styles.bannerTop}>
            {variant === 'featured' && <Badge label={tournament.mode} />}
            {isLive ? <Badge label="LIVE" variant="live" /> : variant === 'featured' ? <Badge label={tournament.type.toUpperCase()} /> : null}
            {tournament.isRegistered ? <Badge label="JOINED" /> : null}
          </View>
          <View>
            <Text style={styles.prizeLabel}>{variant === 'featured' ? 'Prize Pool' : 'Prize'}</Text>
            <Text style={styles.prize}>{formatFC(tournament.prizePool)} FC</Text>
          </View>
        </LinearGradient>

        <View style={styles.body}>
          <Text style={[styles.title, { color: colors.text }]} numberOfLines={2}>{tournament.name}</Text>
          <View style={styles.meta}>
            <View style={styles.metaItem}>
              <MapPin size={12} color={colors.text3} />
              <Text style={[styles.metaText, { color: colors.text2 }]}>{tournament.map}</Text>
            </View>
            {variant === 'featured' && (
              <View style={styles.metaItem}>
                <Users size={12} color={colors.text3} />
                <Text style={[styles.metaText, { color: colors.text2 }]}>
                  {tournament.slots.filled}/{tournament.slots.total}
                </Text>
              </View>
            )}
          </View>

          {variant === 'featured' && (
            <View style={styles.slotsRow}>
              <View style={[styles.slotsTrack, { backgroundColor: colors.bgInset }]}>
                <View style={[styles.slotsFill, { width: `${slotsPercent}%`, backgroundColor: colors.spark }]} />
              </View>
              <Text style={[styles.slotsPct, { color: colors.text3 }]}>{Math.round(slotsPercent)}%</Text>
            </View>
          )}

          <View style={styles.footer}>
            <Text style={[styles.fee, { color: colors.text2 }]}>
              {variant === 'compact' ? `${tournament.entryFee} FC` : `Entry: ${tournament.entryFee} FC`}
            </Text>
            <View style={styles.timer}>
              <Clock size={12} color={isLive ? colors.spark : colors.text3} />
              <Text style={[styles.timerText, { color: isLive ? colors.spark : colors.text3 }]}>{timeText}</Text>
            </View>
          </View>
        </View>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { padding: 0, overflow: 'hidden', width: 280 },
  compact: { width: '100%' },
  banner: { padding: Spacing.s4, minHeight: 100, justifyContent: 'space-between' },
  bannerTop: { flexDirection: 'row', gap: Spacing.s2 },
  prizeLabel: { color: 'rgba(255,255,255,0.7)', fontSize: FontSize.xs, fontWeight: '600' },
  prize: { color: '#FFF', fontSize: FontSize.xxl, fontWeight: '900' },
  body: { padding: Spacing.s4 },
  title: { fontSize: FontSize.md, fontWeight: '800', marginBottom: Spacing.s2 },
  meta: { flexDirection: 'row', gap: Spacing.s3, marginBottom: Spacing.s2 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: FontSize.sm },
  slotsRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s2, marginBottom: Spacing.s2 },
  slotsTrack: { flex: 1, height: 4, borderRadius: Radius.full, overflow: 'hidden' },
  slotsFill: { height: '100%', borderRadius: Radius.full },
  slotsPct: { fontSize: FontSize.xs, fontWeight: '700' },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  fee: { fontSize: FontSize.sm, fontWeight: '700' },
  timer: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  timerText: { fontSize: FontSize.xs, fontWeight: '700' },
});
