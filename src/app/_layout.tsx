import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import { useColorScheme } from 'react-native';
import { ClerkProvider, ClerkLoaded } from '@clerk/clerk-expo';
import * as SecureStore from 'expo-secure-store';
import { ThemeProvider as AppThemeProvider } from '../context/ThemeContext';

import '../global.css';

import { Stack } from 'expo-router';

// Token cache for Clerk
const tokenCache = {
  async getToken(key: string) {
    try {
      return SecureStore.getItemAsync(key);
    } catch (err) {
      return null;
    }
  },
  async saveToken(key: string, value: string) {
    try {
      return SecureStore.setItemAsync(key, value);
    } catch (err) {
      return;
    }
  },
};

const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY || '';

import { useEffect } from 'react';
import { useRouter, useSegments } from 'expo-router';
import { useAuth } from '@clerk/clerk-expo';

function InitialLayout() {
  const { isLoaded, isSignedIn } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const colorScheme = useColorScheme();

  useEffect(() => {
    if (!isLoaded) return;

    const inAuthGroup = segments[0] === 'auth' || segments[0] === 'login' || segments[0] === 'register';
    const isIndex = segments[0] === 'index' || segments[0] === undefined || segments[0] === '';

    if (isSignedIn) {
      if (inAuthGroup || isIndex) router.replace('/dashboard');
    } else if (!isSignedIn && !inAuthGroup && !isIndex) {
      router.replace('/auth');
    }
  }, [isSignedIn, isLoaded, segments]);

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="auth" options={{ headerShown: false }} />
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="register" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="quiz" options={{ title: 'AI Coding Quiz' }} />
        <Stack.Screen name="quiz-results" options={{ headerShown: false }} />
        <Stack.Screen name="ai-from-topic" options={{ headerShown: false }} />
        <Stack.Screen name="ai-upload-notes" options={{ headerShown: false }} />
        <Stack.Screen name="ai-weak-areas" options={{ headerShown: false }} />
        <Stack.Screen name="ai-mix" options={{ headerShown: false }} />
        <Stack.Screen name="saved-questions" options={{ headerShown: false }} />
      </Stack>
    </ThemeProvider>
  );
}

export default function TabLayout() {
  return (
    <AppThemeProvider>
      <ClerkProvider publishableKey={publishableKey} tokenCache={tokenCache}>
        <ClerkLoaded>
          <InitialLayout />
        </ClerkLoaded>
      </ClerkProvider>
    </AppThemeProvider>
  );
}
