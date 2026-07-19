import { View, Text, StyleSheet } from 'react-native';
import { useRushTheme } from '@/providers/theme-provider';
import { FontSize, Radius, Spacing } from '@/constants/rush-theme';

type BadgeProps = {
  label: string;
  variant?: 'live' | 'accent' | 'mode';
};

export function Badge({ label, variant = 'mode' }: BadgeProps) {
  const { colors } = useRushTheme();
  const variantStyle =
    variant === 'live'
      ? { bg: 'rgba(255,69,0,0.15)', color: '#FF4500' }
      : variant === 'accent'
        ? { bg: colors.sparkSoft, color: colors.spark }
        : { bg: colors.bgInset, color: colors.text2 };

  return (
    <View style={[styles.badge, { backgroundColor: variantStyle.bg }]}>
      <Text style={[styles.text, { color: variantStyle.color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: Spacing.s2,
    paddingVertical: 3,
    borderRadius: Radius.sm,
  },
  text: {
    fontSize: FontSize.xs,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
});
