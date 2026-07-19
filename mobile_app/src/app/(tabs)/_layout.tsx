import { Tabs } from 'expo-router';
import { RushTabBar } from '@/components/rush-tab-bar';
import { useRushTheme } from '@/providers/theme-provider';

export default function TabLayout() {
  const { colors } = useRushTheme();

  return (
    <Tabs
      tabBar={(props) => <RushTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.bg },
      }}
    >
      <Tabs.Screen name="home" options={{ title: 'Home' }} />
      <Tabs.Screen name="compete" options={{ title: 'Compete' }} />
      <Tabs.Screen name="clans" options={{ title: 'Clans' }} />
      <Tabs.Screen name="community" options={{ title: 'Community' }} />
      <Tabs.Screen name="wallet" options={{ title: 'Wallet' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
    </Tabs>
  );
}
