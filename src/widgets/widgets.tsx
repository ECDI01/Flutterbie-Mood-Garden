// Android home-screen widgets. They read the saved garden straight from the phone, and show
// no moods at all while App lock is on, so a locked journal stays private.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FlexWidget, SvgWidget, TextWidget } from 'react-native-android-widget';
import { moodFaceSvg } from '../lib/art';
import { focus, mascotSvg, nameOf, STAGE_N, stageOf } from '../lib/lifecycle';
import type { AppState } from '../lib/store';

const BG = '#fffdf8';
const INK = '#2a3a31';
const SOFT = '#6c7d72';
const CHIP = '#eef6ef';

const key = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const svg = (x: string) => (x.includes('xmlns') ? x : x.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '));

export async function loadState(): Promise<Partial<AppState> | null> {
  try {
    const raw = await AsyncStorage.getItem('flutterbie.state.v1');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

const open = (path: string) => ({ clickAction: 'OPEN_URI' as const, clickActionData: { uri: `flutterbie://${path}` } });
const T = ({ text, size, bold, color }: { text: string; size: number; bold?: boolean; color?: `#${string}` }) => (
  <TextWidget text={text} style={{ fontSize: size, fontFamily: bold ? 'Figtree_700Bold' : 'Figtree_500Medium', color: color ?? INK }} />
);

// Small: Flutterbie + "How are you?" One tap opens a check-in. Free for everyone.
export function CheckInWidget({ s }: { s: Partial<AppState> | null }) {
  const fam = s?.fam?.length ? s.fam : [{ name: 'Flutterbie', born: 0, g: 0, wing: 0 }];
  const m = focus(fam);
  const days = (s?.checkInDays?.length ?? 0) + (s?.testDays ?? 0);
  const done = !s?.lockType && s?.checkIns?.some((c) => c.date === key(new Date()));
  return (
    <FlexWidget
      {...open('checkin')}
      accessibilityLabel="Open a mood check-in"
      style={{ height: 'match_parent', width: 'match_parent', backgroundColor: BG, borderRadius: 22, padding: 12, alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}
    >
      <SvgWidget svg={svg(mascotSvg(stageOf(m, days), m))} style={{ width: 84, height: 70 }} />
      <T text={done ? 'Checked in today' : 'How are you?'} size={15} bold />
      <T text={done ? 'Tap to add more' : 'Tap to check in'} size={12} color={SOFT} />
    </FlexWidget>
  );
}

// Wide: this week's moods, the butterfly's stage and flower count. Pro.
export function WeekWidget({ s }: { s: Partial<AppState> | null }) {
  const pro = !!s?.proTest;
  const base = { height: 'match_parent' as const, width: 'match_parent' as const, backgroundColor: BG as `#${string}`, borderRadius: 22, padding: 14 };
  if (!pro)
    return (
      <FlexWidget {...open('paywall')} style={{ ...base, alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
        <T text="Your week in moods" size={15} bold />
        <T text="This widget is part of Flutterbie Pro" size={12} color={SOFT} />
      </FlexWidget>
    );
  if (s?.lockType)
    return (
      <FlexWidget {...open('garden')} style={{ ...base, alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
        <T text="Your garden is locked 🔒" size={15} bold />
        <T text="Moods stay hidden while App lock is on" size={12} color={SOFT} />
      </FlexWidget>
    );
  const fam = s?.fam?.length ? s.fam : [{ name: 'Flutterbie', born: 0, g: 0, wing: 0 }];
  const m = focus(fam);
  const days = (s?.checkInDays?.length ?? 0) + (s?.testDays ?? 0);
  const t = new Date();
  const week = Array.from({ length: 7 }, (_, k) => {
    const d = new Date(t);
    d.setDate(t.getDate() - (6 - k));
    const list = (s?.checkIns ?? []).filter((c) => c.date === key(d));
    const avg = list.length ? Math.round(list.reduce((a, c) => a + c.mood, 0) / list.length) : 0;
    return { lab: d.toLocaleDateString('en-AU', { weekday: 'narrow' }), avg };
  });
  const flowers = s?.flowers?.length ?? 0;
  return (
    <FlexWidget {...open('garden')} style={{ ...base, flexDirection: 'column', justifyContent: 'space-between' }}>
      <FlexWidget style={{ flexDirection: 'row', alignItems: 'center', width: 'match_parent' }}>
        <SvgWidget svg={svg(mascotSvg(stageOf(m, days), m))} style={{ width: 46, height: 38 }} />
        <FlexWidget style={{ flexDirection: 'column', marginLeft: 8, flex: 1 }}>
          <T text={nameOf(m)} size={15} bold />
          <T text={`${STAGE_N[stageOf(m, days)]} · ${flowers} ${flowers === 1 ? 'flower' : 'flowers'}`} size={12} color={SOFT} />
        </FlexWidget>
      </FlexWidget>
      <FlexWidget style={{ flexDirection: 'row', justifyContent: 'space-between', width: 'match_parent' }}>
        {week.map((d, i) => (
          <FlexWidget key={i} style={{ flexDirection: 'column', alignItems: 'center' }}>
            {d.avg ? (
              <SvgWidget svg={svg(moodFaceSvg(d.avg - 1))} style={{ width: 28, height: 28 }} />
            ) : (
              <FlexWidget style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: CHIP }} />
            )}
            <T text={d.lab} size={11} color={SOFT} />
          </FlexWidget>
        ))}
      </FlexWidget>
    </FlexWidget>
  );
}

export const WIDGETS = { CheckIn: CheckInWidget, Week: WeekWidget } as const;
