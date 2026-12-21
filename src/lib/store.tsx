// Everything is kept on this phone only (no accounts, no servers).
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { THEMES, ThemeKey } from './theme';

const KEY = 'flutterbie.state.v1';

export type MoodScale = 'faces' | 'colours' | 'emoji';

export type When = 'morning' | 'afternoon' | 'evening';
export type CheckIn = {
  id: string;
  date: string; // YYYY-MM-DD (local)
  at: string; // ISO time saved
  when: When;
  mood: number; // 1 Rough … 5 Great
  core: number | null; // emotion wheel slice
  subs: string[];
  tags: string[];
  note: string;
  photo: string | null; // file on this phone
};
export type JournalEntry = { id: string; date: string; at: string; when: When; mood: number | null; title: string; text: string };
export type Tag = { k: string; n: string };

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
  checkIns: CheckIn[];
  journal: JournalEntry[];
  customTags: Tag[]; // Pro
  rain: number; // rain bank, 0–5: low days fill the watering can
  lowRun: number; // low check-ins in a row
  firstOpened: string;
};

export const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const today = () => dayKey();
export const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
export const slotNow = (): When => {
  const h = new Date().getHours();
  return h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening';
};

const fresh = (): AppState => ({
  version: 1,
  onboarded: false,
  country: 'AU',
  proTest: false,
  theme: 'petal',
  scale: 'faces',
  reminder: true,
  checkInDays: [],
  checkIns: [],
  journal: [],
  customTags: [],
  rain: 0,
  lowRun: 0,
  firstOpened: today(),
});

type Ctx = {
  ready: boolean;
  s: AppState;
  pro: boolean;
  accent: (typeof THEMES)[number];
  update: (patch: Partial<AppState>) => void;
  saveCheckIn: (c: Omit<CheckIn, 'id' | 'at' | 'date'>) => { low: boolean; showSupport: boolean };
  saveJournal: (j: Omit<JournalEntry, 'id' | 'at' | 'date'>) => void;
  deleteJournal: (id: string) => void;
  deleteCheckIn: (id: string) => void;
  pendingSheet: '' | 'low';
  setPendingSheet: (v: '' | 'low') => void;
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
  const [pendingSheet, setPendingSheet] = useState<'' | 'low'>('');

  const saveCheckIn = useCallback(
    (c: Omit<CheckIn, 'id' | 'at' | 'date'>) => {
      const low = c.mood <= 2;
      const lowRun = low ? s.lowRun + 1 : 0;
      const showSupport = lowRun >= 3; // several low check-ins in a row
      const date = today();
      const ci: CheckIn = { ...c, id: newId(), at: new Date().toISOString(), date };
      setS((prev) => ({
        ...prev,
        checkIns: [...prev.checkIns, ci],
        checkInDays: prev.checkInDays.includes(date) ? prev.checkInDays : [...prev.checkInDays, date],
        rain: low ? Math.min(5, prev.rain + 1) : prev.rain,
        lowRun,
      }));
      if (showSupport) setPendingSheet('low');
      return { low, showSupport };
    },
    [s.lowRun],
  );

  const saveJournal = useCallback((j: Omit<JournalEntry, 'id' | 'at' | 'date'>) => {
    setS((prev) => ({ ...prev, journal: [...prev.journal, { ...j, id: newId(), at: new Date().toISOString(), date: today() }] }));
  }, []);
  const deleteJournal = useCallback((id: string) => setS((prev) => ({ ...prev, journal: prev.journal.filter((x) => x.id !== id) })), []);
  const deleteCheckIn = useCallback((id: string) => setS((prev) => ({ ...prev, checkIns: prev.checkIns.map((x) => (x.id === id ? { ...x, note: '' } : x)) })), []);

  const startFresh = useCallback(async () => {
    await AsyncStorage.removeItem(KEY);
    setS(fresh());
  }, []);

  const pro = s.proTest;
  const accent = useMemo(() => {
    const t = THEMES.find((x) => x.k === s.theme) || THEMES[0];
    return t.pro && !pro ? THEMES[0] : t;
  }, [s.theme, pro]);

  const value = useMemo(
    () => ({ ready, s, pro, accent, update, saveCheckIn, saveJournal, deleteJournal, deleteCheckIn, pendingSheet, setPendingSheet, startFresh }),
    [ready, s, pro, accent, update, saveCheckIn, saveJournal, deleteJournal, deleteCheckIn, pendingSheet, startFresh],
  );
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const v = useContext(StoreContext);
  if (!v) throw new Error('useStore must be used inside StoreProvider');
  return v;
}
