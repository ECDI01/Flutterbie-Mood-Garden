// Plain-English patterns, worked out on the phone from the user's own entries.
import { MOODS, TAGS } from './data';
import { AppState, daysBetween, dayKey } from './store';

export type Day = { date: string; m: number; tags: string[]; grat: boolean };

// One record per day with a check-in: the day's average mood, every tag, and whether a gratitude was planted.
export function dayRecords(s: AppState): Day[] {
  const by: Record<string, { sum: number; n: number; tags: Set<string> }> = {};
  for (const c of s.checkIns) {
    const d = (by[c.date] ||= { sum: 0, n: 0, tags: new Set() });
    d.sum += c.mood;
    d.n++;
    c.tags.forEach((t) => d.tags.add(t));
  }
  const gratDays = new Set(s.flowers.map((f) => f.date));
  // Rituals done that day count like tags, as 'r:<id>'.
  const ritsOn = (date: string) => (s.rits || []).filter((r) => r.log.includes(date)).map((r) => 'r:' + r.id);
  return Object.entries(by)
    .map(([date, d]) => ({ date, m: d.sum / d.n, tags: [...d.tags, ...ritsOn(date)], grat: gratDays.has(date) }))
    .sort((a, b) => (a.date < b.date ? -1 : 1));
}

const avg = (a: Day[]) => (a.length ? a.reduce((x, d) => x + d.m, 0) / a.length : 0);
export const moodName = (m: number) => MOODS[Math.max(0, Math.min(4, Math.round(m) - 1))].n.toLowerCase();
export const moodIndex = (m: number) => Math.max(0, Math.min(4, Math.round(m) - 1));

export type Factor = { k: string; lab: string; ph: string; n: number; a: number; b: number; diff: number };
// Needs at least 3 days with and 3 days without a thing before saying anything about it.
export function factors(s: AppState, days: Day[]): Factor[] {
  const tagList = [
    ...[...TAGS, ...s.customTags].map((t) => ({ ...t, ph: `days with ${t.n.toLowerCase()}` })),
    ...(s.rits || []).map((r) => ({ k: 'r:' + r.id, n: r.name, ph: `days you ${r.name.charAt(0).toLowerCase()}${r.name.slice(1)}` })),
  ];
  return tagList
    .map((t) => {
      const w = days.filter((d) => d.tags.includes(t.k));
      const wo = days.filter((d) => !d.tags.includes(t.k));
      return { k: t.k, lab: t.n, ph: t.ph, n: w.length, a: avg(w), b: avg(wo), diff: avg(w) - avg(wo), wo: wo.length };
    })
    .filter((f) => f.n >= 3 && f.wo >= 3)
    .sort((x, y) => y.diff - x.diff);
}

export function gratitudeEffect(days: Day[]) {
  const w = days.filter((d) => d.grat), wo = days.filter((d) => !d.grat);
  if (w.length < 3 || wo.length < 3) return null;
  return Math.round((avg(w) / avg(wo) - 1) * 100);
}

export function lowAfterPoorSleep(days: Day[]) {
  let bad = 0, low = 0;
  for (let i = 1; i < days.length; i++) {
    if (daysBetween(days[i - 1].date, days[i].date) !== 1) continue;
    if (!days[i - 1].tags.includes('sleep')) {
      bad++;
      if (days[i].m <= 2) low++;
    }
  }
  return bad >= 3 ? Math.round((low / bad) * 100) : null;
}

export const checkedInLast7 = (s: AppState) => {
  const t = dayKey();
  return s.checkInDays.filter((d) => daysBetween(d, t) < 7).length;
};

export { avg };
