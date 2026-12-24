import { AppState, daysBetween, dayKey } from '../lib/store';

// Turns the app's saved data into what the garden drawing needs.
export function gardenState(s: AppState, pro: boolean, days: number) {
  const t = dayKey();
  const todays = s.checkIns.filter((c) => c.date === t);
  return {
    plan: pro ? 'pro' : 'free',
    country: s.country,
    day: 0,
    daysUsed: days,
    rain: s.rain,
    lastGrat: daysBetween(t, s.lastGrat), // 0 today, negative in the past
    today: {
      mood: todays.length ? todays[todays.length - 1].mood : null,
      tags: todays.flatMap((c) => c.tags),
      grat: s.flowers.filter((f) => f.date === t).length,
    },
    flowers: s.flowers.map((f) => ({ id: f.id, cat: f.cat, t: f.text, d: daysBetween(t, f.date), s: f.s, p: f.p })),
    fam: s.fam,
    rits: (s.rits || []).map((r) => ({ id: r.id, log: r.log.map((d) => daysBetween(t, d)) })),
    friends: pro ? s.friends.map((f, k) => ({ id: f.id, name: f.name, log: f.log.map((d) => daysBetween(t, d)), a: daysBetween(t, f.added), k })) : [],
    acts: pro ? s.acts.map((f) => ({ id: f.id, name: f.name, log: f.log.map((d) => daysBetween(t, d)), a: daysBetween(t, f.added) })) : [],
  };
}

export type GardenMsg = { type: 'ready' } | { type: 'full' } | { type: 'land' } | { type: 'exit' } | { type: 'share' } | { type: 'flower'; id: string } | { type: 'bfly'; i: number } | { type: 'bee'; id: string } | { type: 'lady'; id: string } | { type: 'status'; msg: string; night: boolean; dark?: boolean; season: string };
