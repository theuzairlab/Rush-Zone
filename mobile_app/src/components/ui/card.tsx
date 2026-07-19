import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { useRushTheme } from '@/providers/theme-provider';
import { Radius, Spacing } from '@/constants/rush-theme';

type CardProps = {
  children: React.ReactNode;
  style?: ViewStyle;
  premium?: boolean;
};

export function Card({ children, style, premium }: CardProps) {
  const { colors } = useRushTheme();
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.bgCard,
          borderColor: premium ? colors.spark : colors.border,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.md,
    borderWidth: 1,
    padding: Spacing.s4,
  },
});
