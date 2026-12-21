// Everything is kept on this phone only (no accounts, no servers).
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { THEMES, ThemeKey } from './theme';

const KEY = 'flutterbie.state.v1';

export type MoodScale = 'faces' | 'colours' | 'emoji';

export type AppState = {
  version: 1;
  onboarded: boolean;
  country: string; // AU, NZ, GB, IE, US, CA or XX
  // Tester-only switch. Replaced by real purchases (RevenueCat) before launch.
  proTest: boolean;
  theme: ThemeKey;
  scale: MoodScale;
  reminder: boolean;
  checkInDays: string[]; // dates (YYYY-MM-DD) with at least one check-in
  firstOpened: string;
};

const today = () => new Date().toISOString().slice(0, 10);

const fresh = (): AppState => ({
  version: 1,
  onboarded: false,
  country: 'AU',
  proTest: false,
  theme: 'petal',
  scale: 'faces',
  reminder: true,
  checkInDays: [],
  firstOpened: today(),
});

type Ctx = {
  ready: boolean;
  s: AppState;
  pro: boolean;
  accent: (typeof THEMES)[number];
  update: (patch: Partial<AppState>) => void;
  startFresh: () => Promise<void>;
};

const StoreContext = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [s, setS] = useState<AppState>(fresh);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) setS({ ...fresh(), ...JSON.parse(raw) });
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (ready) AsyncStorage.setItem(KEY, JSON.stringify(s)).catch(() => {});
  }, [s, ready]);

  const update = useCallback((patch: Partial<AppState>) => setS((prev) => ({ ...prev, ...patch })), []);
  const startFresh = useCallback(async () => {
    await AsyncStorage.removeItem(KEY);
    setS(fresh());
  }, []);

  const pro = s.proTest;
  const accent = useMemo(() => {
    const t = THEMES.find((x) => x.k === s.theme) || THEMES[0];
    return t.pro && !pro ? THEMES[0] : t;
  }, [s.theme, pro]);

  const value = useMemo(() => ({ ready, s, pro, accent, update, startFresh }), [ready, s, pro, accent, update, startFresh]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const v = useContext(StoreContext);
  if (!v) throw new Error('useStore must be used inside StoreProvider');
  return v;
}
