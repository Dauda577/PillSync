import { useEffect, useState } from 'react';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import 'react-native-reanimated';

import { NotificationProvider } from '@/components/notifications';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { supabase } from '@/lib/supabase';
import type { Session } from '@supabase/supabase-js';

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const router = useRouter();
  const segments = useSegments();

  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [hasSeenOnboarding, setHasSeenOnboarding] = useState<boolean | undefined>(undefined);

  // ── Check onboarding status ───────────────────────────────────────────────
  useEffect(() => {
    // TEMP: uncomment the line below once to reset onboarding during development
    // await AsyncStorage.removeItem('hasSeenOnboarding');
    AsyncStorage.getItem('hasSeenOnboarding').then((val) => {
      setHasSeenOnboarding(val === 'true');
    });
  }, []);

  // ── Listen for auth state ─────────────────────────────────────────────────
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  // ── Redirect logic ────────────────────────────────────────────────────────
  useEffect(() => {
    if (session === undefined || hasSeenOnboarding === undefined) return;
    if (segments.length === 0) return;

    const inOnboarding = segments[0] === 'onboarding';
    const inAuthScreen = segments[0] === 'screens';
    const inTabs = segments[0] === '(tabs)';

    // 1. Never seen onboarding → show it first, regardless of auth state
    if (!hasSeenOnboarding) {
      if (!inOnboarding) router.replace('/onboarding');
      return;
    }

    // 2. Seen onboarding, not logged in → show auth
    if (!session) {
      if (!inAuthScreen) router.replace('/screens/AuthScreen');
      return;
    }

    // 3. Seen onboarding, logged in → go to tabs
    if (!inTabs) {
      router.replace('/(tabs)');
    }
  }, [session, segments, hasSeenOnboarding]);

  // Block render until both are resolved
  if (session === undefined || hasSeenOnboarding === undefined) return null;

  return (
    <NotificationProvider>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="onboarding" options={{ headerShown: false }} />
          <Stack.Screen name="screens/AuthScreen" options={{ headerShown: false }} />
          <Stack.Screen
            name="modal"
            options={{ presentation: 'modal', title: 'New Medication', headerShown: false }}
          />
        </Stack>
        <StatusBar style="auto" />
      </ThemeProvider>
    </NotificationProvider>
  );
}