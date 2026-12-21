import { AppState, daysBetween, dayKey } from '../lib/store';

// Turns the app's saved data into what the garden drawing needs.
export function gardenState(s: AppState, pro: boolean) {
  const t = dayKey();
  const todays = s.checkIns.filter((c) => c.date === t);
  return {
    plan: pro ? 'pro' : 'free',
    country: s.country,
    day: 0,
    daysUsed: s.checkInDays.length,
    rain: s.rain,
    lastGrat: daysBetween(t, s.lastGrat), // 0 today, negative in the past
    today: {
      mood: todays.length ? todays[todays.length - 1].mood : null,
      tags: todays.flatMap((c) => c.tags),
      grat: s.flowers.filter((f) => f.date === t).length,
    },
    flowers: s.flowers.map((f) => ({ id: f.id, cat: f.cat, t: f.text, d: daysBetween(t, f.date), s: f.s, p: f.p })),
    fam: [{ name: 'Flutterbie', born: 0, g: 0, wing: 0 }],
  };
}

export type GardenMsg = { type: 'ready' } | { type: 'full' } | { type: 'land' } | { type: 'exit' } | { type: 'flower'; id: string } | { type: 'status'; msg: string; night: boolean; season: string };
