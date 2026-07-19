import { useEffect, useState } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProviders } from '@/providers/app-providers';
import { SplashOverlay } from '@/components/splash-overlay';
import { useAuth } from '@/providers/auth-provider';
import { useRushTheme } from '@/providers/theme-provider';

SplashScreen.preventAutoHideAsync();

function RootNavigator() {
  const { isLoggedIn, isReady } = useAuth();
  const { scheme, colors } = useRushTheme();
  const segments = useSegments();
  const router = useRouter();
  const [splashDone, setSplashDone] = useState(false);

  useEffect(() => {
    if (isReady && splashDone) SplashScreen.hideAsync();
  }, [isReady, splashDone]);

  useEffect(() => {
    if (!isReady || !splashDone) return;
    const inAuth = segments[0] === 'login';
    if (!isLoggedIn && !inAuth) router.replace('/login');
    else if (isLoggedIn && inAuth) router.replace('/(tabs)/home');
  }, [isLoggedIn, isReady, splashDone, segments, router]);

  if (!splashDone) {
    return <SplashOverlay onFinish={() => setSplashDone(true)} />;
  }

  return (
    <>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.bg },
        }}
      >
        <Stack.Screen name="index" options={{ animation: 'none' }} />
        <Stack.Screen name="login" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="tournament/[id]" options={{ presentation: 'card' }} />
        <Stack.Screen name="clan/[id]" />
        <Stack.Screen name="admin-profile/[id]" />
        <Stack.Screen name="edit-clan/[id]" />
        <Stack.Screen name="challenge" />
        <Stack.Screen name="live" />
        <Stack.Screen name="match-chat" />
        <Stack.Screen name="support-chat" />
        <Stack.Screen name="edit-profile" />
        <Stack.Screen name="create-clan" />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AppProviders>
          <RootNavigator />
        </AppProviders>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
