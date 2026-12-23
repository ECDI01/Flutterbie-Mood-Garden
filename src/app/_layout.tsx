import {
  Figtree_400Regular,
  Figtree_500Medium,
  Figtree_600SemiBold,
  Figtree_700Bold,
  Figtree_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/figtree';
import { Stack } from 'expo-router';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef } from 'react';
import { LockScreen } from '../components/LockScreen';
import { toast } from '../lib/feedback';
import { applyReminder } from '../lib/reminders';
import { StoreProvider, useStore } from '../lib/store';
import { applyAppearance, C } from '../lib/theme';

SplashScreen.preventAutoHideAsync().catch(() => {});

function Gate() {
  const { ready, s } = useStore();
  const [fontsLoaded] = useFonts({ Figtree_400Regular, Figtree_500Medium, Figtree_600SemiBold, Figtree_700Bold, Figtree_800ExtraBold });
  const done = ready && fontsLoaded;
  useEffect(() => {
    if (done) SplashScreen.hideAsync().catch(() => {});
  }, [done]);
  // Keep the phone's daily reminder in step with Settings (asks for permission the first time).
  const warned = useRef(false);
  const want = ready && s.onboarded && s.reminder;
  useEffect(() => {
    if (!ready) return;
    applyReminder(want, s.reminderTime).then((ok) => {
      if (!ok && !warned.current) {
        warned.current = true;
        toast("Notifications are off for Flutterbie. You can turn them on in your phone's settings.");
      }
    });
  }, [ready, want, s.reminderTime]);
  applyAppearance(!!s.dark);
  if (!done) return null;
  return (
    <>
      <StatusBar style={s.dark ? 'light' : 'dark'} />
      {/* Re-mount the screens when Appearance changes so every colour updates. */}
      <Stack key={s.dark ? 'dark' : 'light'} screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg } }} />
      <LockScreen />
    </>
  );
}

export default function RootLayout() {
  return (
    <KeyboardProvider statusBarTranslucent navigationBarTranslucent>
      <StoreProvider>
        <Gate />
      </StoreProvider>
    </KeyboardProvider>
  );
}
