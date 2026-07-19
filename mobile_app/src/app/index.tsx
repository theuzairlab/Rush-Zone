import { Redirect } from 'expo-router';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { useAuth } from '@/providers/auth-provider';
import { useRushTheme } from '@/providers/theme-provider';

export default function Index() {
  const { isLoggedIn, isReady } = useAuth();
  const { colors } = useRushTheme();

  if (!isReady) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.bg }]}>
        <ActivityIndicator size="large" color={colors.spark} />
      </View>
    );
  }

  return <Redirect href={isLoggedIn ? '/(tabs)/home' : '/login'} />;
}

const styles = StyleSheet.create({
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
});
