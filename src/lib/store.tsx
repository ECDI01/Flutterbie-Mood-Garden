// Everything is kept on this phone only (no accounts, no servers).
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState as RNAppState } from 'react-native';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { THEMES, ThemeKey } from './theme';
import { FIRST, focus, grow, Member, stageOf } from './lifecycle';
import { Stage } from './data';
import type { Pal } from './critters';

import { refreshWidgets } from '../widgets/refresh';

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
  friends?: string[]; // Pro: who you were with
  acts?: string[]; // Pro: exercise done
};
export type JournalEntry = { id: string; date: string; at: string; when: When; mood: number | null; title: string; text: string };
export type Tag = { k: string; n: string };
export type Ritual = { id: string; k?: string; name: string; log: string[] }; // log = dates done
export type CalmEntry = { date: string; k: string; min: number; b: number; a: number }; // b/a = feeling before/after, 1–5 (0 = not rated)
export type Celebration = '' | 'chrysalis' | 'butterfly' | 'flown' | 'newgen';
export type Flower = { id: string; cat: string; text: string; date: string; s: number; p: number }; // s = size now, p = peak size

export type AppState = {
  version: 1;
  onboarded: boolean;
  country: string; // AU, NZ, GB, IE, US, CA or XX
  // Tester-only switch. Replaced by real purchases (RevenueCat) before launch.
  proTest: boolean;
  theme: ThemeKey;
  scale: MoodScale;
  appIcon: string;
  reminder: boolean;
  checkInDays: string[]; // dates (YYYY-MM-DD) with at least one check-in
  fam: Member[]; // every butterfly; the last one is the current focus
  friends: Pal[]; // Pro: a bee for each friend
  acts: Pal[]; // Pro: a ladybird for each kind of exercise
  testDays: number; // tester-only extra check-in days
  checkIns: CheckIn[];
  journal: JournalEntry[];
  customTags: Tag[]; // Pro
  flowers: Flower[];
  lastGrat: string; // date of the last gratitude (or first open)
  lastTick: string; // last day the garden's quiet-day rules were applied
  rain: number; // rain bank, 0–5: low days fill the watering can
  lowRun: number; // low check-ins in a row
  reminderTime: string; // 'HH:MM', local
  lockType: '' | 'pin' | 'pw'; // the code itself is hashed in secure storage
  bkLast: string; // ISO time of the last backup saved (Pro)
  bkPw: boolean; // a backup password is set (kept in secure storage)
  rits: Ritual[]; // little rituals (free up to 3)
  calmLog: CalmEntry[];
  voice: 'f' | 'm'; // meditation voice
  calmMin: number; // chosen length in minutes
  dark: boolean; // Appearance: dark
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

// Moves the life cycle on to a new number of check-in days and says what to celebrate.
function advance(st: AppState, days: number, pro: boolean): { fam: Member[]; kind: Celebration } {
  const before = stageOf(focus(st.fam), st.checkInDays.length + st.testDays);
  const fam = grow(st.fam, days, pro);
  if (fam.length > st.fam.length) return { fam, kind: 'newgen' };
  const after: Stage = stageOf(focus(fam), days);
  return { fam, kind: after !== before ? (after as Celebration) : '' };
}

export const daysBetween = (a: string, b: string) => {
  const [y1, m1, d1] = a.split('-').map(Number);
  const [y2, m2, d2] = b.split('-').map(Number);
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 864e5);
};

// Days that passed without a gratitude gently shrink flowers, but never below 55% of their best.
// Flowers never die.
function applyQuietDays(st: AppState): AppState {
  const t = today();
  const gap = daysBetween(st.lastTick, t);
  if (gap <= 0) return st;
  const planted = new Set(st.flowers.map((f) => f.date));
  let flowers = st.flowers;
  for (let i = 0; i < gap; i++) {
    const d = new Date(st.lastTick + 'T12:00:00');
    d.setDate(d.getDate() + i);
    if (planted.has(dayKey(d))) continue;
    flowers = flowers.map((f) => ({ ...f, s: Math.max(f.p * 0.55, f.s - 0.06) }));
  }
  return { ...st, flowers, lastTick: t };
}

const fresh = (): AppState => ({
  version: 1,
  onboarded: false,
  country: 'AU',
  proTest: false,
  theme: 'petal',
  scale: 'faces',
  appIcon: 'Petal',
  reminder: true,
  checkInDays: [],
  fam: [FIRST],
  friends: [],
  acts: [],
  testDays: 0,
  checkIns: [],
  journal: [],
  customTags: [],
  flowers: [],
  lastGrat: today(),
  lastTick: today(),
  rain: 0,
  lowRun: 0,
  reminderTime: '20:00',
  lockType: '',
  bkLast: '',
  bkPw: false,
  rits: [],
  calmLog: [],
  voice: 'f',
  calmMin: 1,
  dark: false,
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
  plantGratitude: (cat: string, text: string) => number;
  testQuietDay: () => void; // tester tool: a day passes with no gratitude
  deleteCheckIn: (id: string) => void;
  days: number; // check-in days so far
  celebrate: Celebration;
  setCelebrate: (c: Celebration) => void;
  addTestDays: (n: number) => void;
  pendingSheet: '' | 'low' | 'pattern';
  setPendingSheet: (v: '' | 'low' | 'pattern') => void;
  tickRitual: (id: string) => void;
  logCalm: (e: Omit<CalmEntry, 'date'>) => void;
  rateCalm: (a: number) => void;
  startFresh: () => Promise<void>;
  replaceAll: (data: Partial<AppState>) => void;
};

const StoreContext = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [s, setS] = useState<AppState>(fresh);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) setS(applyQuietDays({ ...fresh(), ...JSON.parse(raw) }));
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  // When the app comes back after midnight, catch the garden up.
  useEffect(() => {
    const sub = RNAppState.addEventListener('change', (st) => {
      if (st === 'active') setS((prev) => applyQuietDays(prev));
    });
    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (ready) AsyncStorage.setItem(KEY, JSON.stringify(s)).then(() => refreshWidgets(s)).catch(() => {});
  }, [s, ready]);

  const update = useCallback((patch: Partial<AppState>) => setS((prev) => ({ ...prev, ...patch })), []);
  const [pendingSheet, setPendingSheet] = useState<'' | 'low' | 'pattern'>('');
  const [celebrate, setCelebrate] = useState<Celebration>('');
  const addTestDays = useCallback(
    (n: number) => {
      // Step one day at a time and stop at a milestone, so a jump never skips the take-off
      // (the butterfly always flies first; the new caterpillar comes the next check-in day).
      const base = s.checkInDays.length + s.testDays;
      let st = s;
      let k = 0;
      let kind: Celebration = '';
      while (k < n && !kind) {
        k++;
        const next = advance(st, base + k, s.proTest);
        st = { ...st, testDays: s.testDays + k, fam: next.fam };
        kind = next.kind;
      }
      setS((prev) => ({ ...prev, testDays: st.testDays, fam: st.fam }));
      if (kind) setCelebrate(kind);
    },
    [s],
  );
  const days = s.checkInDays.length + s.testDays;

  const saveCheckIn = useCallback(
    (c: Omit<CheckIn, 'id' | 'at' | 'date'>) => {
      const low = c.mood <= 2;
      const lowRun = low ? s.lowRun + 1 : 0;
      const showSupport = lowRun >= 3; // several low check-ins in a row
      const date = today();
      const ci: CheckIn = { ...c, id: newId(), at: new Date().toISOString(), date };
      const newDay = !s.checkInDays.includes(date);
      const next = newDay ? advance(s, s.checkInDays.length + s.testDays + 1, s.proTest) : null;
      setS((prev) => ({
        ...prev,
        checkIns: [...prev.checkIns, ci],
        checkInDays: prev.checkInDays.includes(date) ? prev.checkInDays : [...prev.checkInDays, date],
        fam: next ? next.fam : prev.fam,
        friends: prev.friends.map((f) => (c.friends?.includes(f.id) && !f.log.includes(date) ? { ...f, log: [...f.log, date] } : f)),
        acts: prev.acts.map((f) => (c.acts?.includes(f.id) && !f.log.includes(date) ? { ...f, log: [...f.log, date] } : f)),
        rain: low ? Math.min(5, prev.rain + 1) : prev.rain,
        lowRun,
      }));
      if (showSupport) setPendingSheet('low');
      else if (next?.kind) setCelebrate(next.kind);
      else setPendingSheet('pattern');
      return { low, showSupport };
    },
    [s],
  );

  // Tap a ritual to mark it done today (tap again to undo). Nothing ever wilts.
  const tickRitual = useCallback((id: string) => {
    const d = today();
    setS((prev) => ({ ...prev, rits: prev.rits.map((r) => (r.id !== id ? r : r.log.includes(d) ? { ...r, log: r.log.filter((x) => x !== d) } : { ...r, log: [...r.log, d] })) }));
  }, []);
  // A finished breathing exercise or meditation; also ticks the "Three slow breaths" ritual.
  const logCalm = useCallback((e: Omit<CalmEntry, 'date'>) => {
    const d = today();
    setS((prev) => ({
      ...prev,
      calmLog: [...prev.calmLog, { ...e, date: d }],
      rits: prev.rits.map((r) => (r.k === 'breathe' && !r.log.includes(d) ? { ...r, log: [...r.log, d] } : r)),
    }));
  }, []);
  const rateCalm = useCallback((a: number) => setS((prev) => (prev.calmLog.length ? { ...prev, calmLog: prev.calmLog.map((x, i, arr) => (i === arr.length - 1 ? { ...x, a } : x)) } : prev)), []);

  const saveJournal = useCallback((j: Omit<JournalEntry, 'id' | 'at' | 'date'>) => {
    setS((prev) => ({ ...prev, journal: [...prev.journal, { ...j, id: newId(), at: new Date().toISOString(), date: today() }] }));
  }, []);
  // Each gratitude plants a flower and helps every flower grow. Shrunken flowers bounce back
  // quickly, and the rain bank (from low days) gives a bigger growth spurt.
  const plantGratitude = useCallback(
    (cat: string, text: string) => {
      const used = s.rain;
      const bonus = used * 0.07;
      const date = today();
      setS((prev) => ({
        ...prev,
        flowers: [
          ...prev.flowers.map((f) => {
            const back = f.s < f.p ? (f.p - f.s) * 0.65 : 0;
            const ns = Math.min(1.7, f.s + 0.07 + back + bonus);
            return { ...f, s: ns, p: Math.max(f.p, ns) };
          }),
          { id: newId(), cat, text, date, s: 0.35, p: 0.35 },
        ],
        rain: 0,
        lastGrat: date,
      }));
      return used;
    },
    [s.rain],
  );
  const testQuietDay = useCallback(
    () => setS((prev) => ({ ...prev, flowers: prev.flowers.map((f) => ({ ...f, s: Math.max(f.p * 0.55, f.s - 0.06) })) })),
    [],
  );
  const deleteJournal = useCallback((id: string) => setS((prev) => ({ ...prev, journal: prev.journal.filter((x) => x.id !== id) })), []);
  const deleteCheckIn = useCallback((id: string) => setS((prev) => ({ ...prev, checkIns: prev.checkIns.map((x) => (x.id === id ? { ...x, note: '' } : x)) })), []);

  const startFresh = useCallback(async () => {
    await AsyncStorage.removeItem(KEY);
    setS(fresh());
  }, []);

  // Restoring a backup: everything comes from the file, except this phone's own lock and tester switch.
  const replaceAll = useCallback(
    (data: Partial<AppState>) => setS((prev) => applyQuietDays({ ...fresh(), ...data, onboarded: true, lockType: prev.lockType, proTest: prev.proTest, bkPw: prev.bkPw })),
    [],
  );

  const pro = s.proTest;
  const accent = useMemo(() => {
    const f = THEMES.find((x) => x.k === s.theme) || THEMES[0];
    const t = f.pro && !pro ? THEMES[0] : f;
    return s.dark ? { ...t, accs: t.accd, acc2: t.accl } : t;
  }, [s.theme, pro, s.dark]);

  const value = useMemo(
    () => ({ ready, s, pro, accent, update, saveCheckIn, saveJournal, deleteJournal, deleteCheckIn, plantGratitude, testQuietDay, days, celebrate, setCelebrate, addTestDays, pendingSheet, setPendingSheet, startFresh, replaceAll, tickRitual, logCalm, rateCalm }),
    [ready, s, pro, accent, update, saveCheckIn, saveJournal, deleteJournal, deleteCheckIn, plantGratitude, testQuietDay, days, celebrate, addTestDays, pendingSheet, startFresh, replaceAll, tickRitual, logCalm, rateCalm],
  );
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const v = useContext(StoreContext);
  if (!v) throw new Error('useStore must be used inside StoreProvider');
  return v;
}
