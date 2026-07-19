import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useRouter, Href } from 'expo-router';
import { Swords, Trophy, Shield, MessageCircle } from 'lucide-react-native';
import { useRushTheme } from '@/providers/theme-provider';
import { FontSize, Radius, Spacing } from '@/constants/rush-theme';

const ACTIONS = [
  { id: 'challenge', label: '1v1\nChallenge', route: '/challenge' as Href, Icon: Swords, tone: 'orange' },
  { id: 'tournament', label: 'Join\nTournament', route: '/(tabs)/compete' as Href, Icon: Trophy, tone: 'blue' },
  { id: 'clanwar', label: 'Clan\nWar', route: '/(tabs)/clans' as Href, Icon: Shield, tone: 'purple' },
  { id: 'community', label: 'Community\nFeed', route: '/(tabs)/community' as Href, Icon: MessageCircle, tone: 'green' },
] as const;

const TONE_BG: Record<string, string> = {
  orange: 'rgba(255,107,44,0.12)',
  blue: 'rgba(52,152,219,0.12)',
  purple: 'rgba(155,89,182,0.12)',
  green: 'rgba(46,204,113,0.12)',
};

const TONE_COLOR: Record<string, string> = {
  orange: '#FF6B2C',
  blue: '#3498DB',
  purple: '#9B59B6',
  green: '#2ECC71',
};

export function QuickActions() {
  const router = useRouter();
  const { colors } = useRushTheme();

  return (
    <View style={styles.grid}>
      {ACTIONS.map(({ id, label, route, Icon, tone }) => (
        <Pressable
          key={id}
          style={[styles.action, { backgroundColor: colors.bgCard, borderColor: colors.border }]}
          onPress={() => router.push(route)}
        >
          <View style={[styles.iconWrap, { backgroundColor: TONE_BG[tone] }]}>
            <Icon size={22} color={TONE_COLOR[tone]} />
          </View>
          <Text style={[styles.label, { color: colors.text2 }]}>{label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: Spacing.s5,
    gap: Spacing.s3,
  },
  action: {
    width: '47%',
    borderRadius: Radius.md,
    borderWidth: 1,
    padding: Spacing.s4,
    alignItems: 'center',
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.s2,
  },
  label: {
    fontSize: FontSize.sm,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 18,
  },
});
