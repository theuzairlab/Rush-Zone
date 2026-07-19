import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useRushTheme } from '@/providers/theme-provider';
import { FontSize, Spacing } from '@/constants/rush-theme';

type SectionHeaderProps = {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
  badge?: React.ReactNode;
};

export function SectionHeader({ title, actionLabel, onAction, badge }: SectionHeaderProps) {
  const { colors } = useRushTheme();
  return (
    <View style={styles.row}>
      <View style={styles.left}>
        <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
        {badge}
      </View>
      {actionLabel ? (
        <Pressable onPress={onAction}>
          <Text style={[styles.action, { color: colors.spark }]}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.s5,
    marginBottom: Spacing.s3,
  },
  left: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s2 },
  title: { fontSize: FontSize.lg, fontWeight: '800' },
  action: { fontSize: FontSize.sm, fontWeight: '700' },
});
