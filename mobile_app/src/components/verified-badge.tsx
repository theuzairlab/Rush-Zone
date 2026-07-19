import { Text, StyleSheet } from 'react-native';
import { useRushTheme } from '@/providers/theme-provider';
import { FontSize } from '@/constants/rush-theme';

export function VerifiedBadgeInline() {
  const { colors } = useRushTheme();
  return <Text style={[styles.badge, { color: colors.spark }]}>✓</Text>;
}

const styles = StyleSheet.create({
  badge: { fontSize: FontSize.sm, fontWeight: '800' },
});
