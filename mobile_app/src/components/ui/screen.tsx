import { View, ScrollView, StyleSheet, RefreshControl, type ViewStyle, type ScrollViewProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRushTheme } from '@/providers/theme-provider';
import { Spacing } from '@/constants/rush-theme';

type ScreenProps = {
  children: React.ReactNode;
  scroll?: boolean;
  style?: ViewStyle;
  contentStyle?: ViewStyle;
  edges?: ('top' | 'bottom')[];
  refreshing?: boolean;
  onRefresh?: () => void;
} & Pick<ScrollViewProps, 'contentContainerStyle' | 'showsVerticalScrollIndicator'>;

export function Screen({
  children,
  scroll = true,
  style,
  contentStyle,
  edges = ['top'],
  contentContainerStyle,
  showsVerticalScrollIndicator = false,
  refreshing = false,
  onRefresh,
}: ScreenProps) {
  const insets = useSafeAreaInsets();
  const { colors } = useRushTheme();

  const paddingTop = edges.includes('top') ? Math.max(insets.top, 44) + Spacing.s3 : 0;
  const paddingBottom = edges.includes('bottom') ? insets.bottom + Spacing.s8 : Spacing.s8;

  if (!scroll) {
    return (
      <View style={[{ flex: 1, backgroundColor: colors.bg, paddingTop }, style]}>
        {children}
      </View>
    );
  }

  return (
    <ScrollView
      style={[{ flex: 1, backgroundColor: colors.bg }, style]}
      contentContainerStyle={[
        { paddingTop, paddingBottom },
        contentContainerStyle,
        contentStyle,
      ]}
      showsVerticalScrollIndicator={showsVerticalScrollIndicator}
      refreshControl={
        onRefresh ? (
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.spark} colors={[colors.spark]} />
        ) : undefined
      }
    >
      {children}
    </ScrollView>
  );
}

export const screenStyles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: Spacing.s5,
    paddingBottom: Spacing.s3,
  },
  headerActions: {
    flexDirection: 'row',
    gap: Spacing.s4,
    alignItems: 'center',
    paddingTop: 4,
  },
  iconBtn: {
    padding: Spacing.s2,
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
