import { View, Pressable, Text, StyleSheet } from 'react-native';
import { Home, Trophy, Layers, MessageCircle, Wallet, User } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRushTheme } from '@/providers/theme-provider';
import { FontSize, Spacing } from '@/constants/rush-theme';

const ICONS: Record<string, typeof Home> = {
  home: Home,
  compete: Trophy,
  clans: Layers,
  community: MessageCircle,
  wallet: Wallet,
  profile: User,
};

const LABELS: Record<string, string> = {
  home: 'Home',
  compete: 'Compete',
  clans: 'Clans',
  community: 'Community',
  wallet: 'Wallet',
  profile: 'Profile',
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function RushTabBar({ state, navigation }: any) {
  const insets = useSafeAreaInsets();
  const { colors } = useRushTheme();

  return (
    <View
      style={[
        styles.bar,
        {
          backgroundColor: colors.bgCard,
          borderTopColor: colors.border,
          paddingBottom: Math.max(insets.bottom, 8),
        },
      ]}
    >
      {state.routes.map((route: { key: string; name: string }, index: number) => {
        const isFocused = state.index === index;
        const Icon = ICONS[route.name] ?? Home;
        const label = LABELS[route.name] ?? route.name;

        return (
          <Pressable
            key={route.key}
            accessibilityRole="button"
            accessibilityState={isFocused ? { selected: true } : {}}
            onPress={() => {
              const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
              if (!isFocused && !event.defaultPrevented) navigation.navigate(route.name);
            }}
            style={styles.tab}
          >
            <Icon size={22} color={isFocused ? colors.spark : colors.text3} strokeWidth={isFocused ? 2.5 : 2} />
            <Text style={[styles.label, { color: isFocused ? colors.spark : colors.text3 }]}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingTop: Spacing.s2,
  },
  tab: { flex: 1, alignItems: 'center', gap: 4, paddingVertical: 4 },
  label: { fontSize: FontSize.xs - 1, fontWeight: '600' },
});
