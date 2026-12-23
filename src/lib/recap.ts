// Monthly recap and Year in Pixels numbers, worked out from the user's own entries on the phone.
import { catOf, MOODS, TAGS } from './data';
import { Day } from './insights';
import { AppState } from './store';

export const monthKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
export const monthName = (key: string, style: 'long' | 'short' = 'long') => {
  const [y, m] = key.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-AU', { month: style });
};
// Tags and little rituals (stored as 'r:<id>') both show by their friendly name.
const tagName = (s: AppState, k: string) =>
  k.startsWith('r:') ? (s.rits || []).find((r) => 'r:' + r.id === k)?.name ?? 'A little ritual' : [...TAGS, ...s.customTags].find((t) => t.k === k)?.n ?? k;
const mean = (a: number[]) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);

export type Recap = {
  key: string;
  days: number; // check-in days
  best: { date: string; m: number; tags: string[]; grats: number } | null;
  top: { n: string; v: number }[];
  avg: number; // 0 when no check-ins
  prevAvg: number;
  gratBright: boolean; // gratitude days brighter than the rest
  flowers: { n: number; kinds: string[]; topCat: string | null };
};

export function recapFor(s: AppState, days: Day[], key: string): Recap {
  const inM = days.filter((d) => d.date.startsWith(key));
  const [y, m] = key.split('-').map(Number);
  const prevKey = monthKey(new Date(y, m - 2, 1));
  const prev = days.filter((d) => d.date.startsWith(prevKey));
  const fl = s.flowers.filter((f) => f.date.startsWith(key));
  // Best day: highest mood, ties go to the day with more going on.
  let best: Recap['best'] = null;
  for (const d of inM) {
    const grats = fl.filter((f) => f.date === d.date).length;
    const score = d.m * 10 + d.tags.length + grats;
    if (!best || score > best.m * 10 + best.tags.length + best.grats) best = { date: d.date, m: d.m, tags: d.tags, grats };
  }
  const counts: Record<string, number> = {};
  inM.forEach((d) => d.tags.forEach((t) => (counts[t] = (counts[t] || 0) + 1)));
  const top = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([k, v]) => ({ n: tagName(s, k), v }));
  const catCount: Record<string, number> = {};
  fl.forEach((f) => (catCount[f.cat] = (catCount[f.cat] || 0) + 1));
  const topCat = Object.entries(catCount).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
  const gw = inM.filter((d) => d.grat).map((d) => d.m), gwo = inM.filter((d) => !d.grat).map((d) => d.m);
  return {
    key,
    days: inM.length,
    best,
    top,
    avg: mean(inM.map((d) => d.m)),
    prevAvg: mean(prev.map((d) => d.m)),
    gratBright: gw.length >= 2 && gwo.length >= 2 && mean(gw) > mean(gwo),
    flowers: { n: fl.length, kinds: fl.slice(-6).map((f) => catOf(f.cat).f), topCat },
  };
}

// Months that have any check-in or flower, newest first, always including this month.
export function recapMonths(s: AppState): string[] {
  const set = new Set<string>([monthKey(new Date())]);
  s.checkIns.forEach((c) => set.add(c.date.slice(0, 7)));
  s.flowers.forEach((f) => set.add(f.date.slice(0, 7)));
  return [...set].sort().reverse();
}

// The brightest run of two weeks in a year (needs at least 5 check-ins in it).
export function brightestStretch(s: AppState, days: Day[], year: number) {
  const yd = days.filter((d) => d.date.startsWith(String(year)));
  let best: { from: string; to: string; m: number; tag: string | null } | null = null;
  for (let i = 0; i < yd.length; i++) {
    const start = new Date(yd[i].date + 'T12:00:00');
    const end = new Date(start);
    end.setDate(end.getDate() + 13);
    const win = yd.filter((d) => d.date >= yd[i].date && new Date(d.date + 'T12:00:00') <= end);
    if (win.length < 5) continue;
    const m = mean(win.map((d) => d.m));
    if (!best || m > best.m) {
      const c: Record<string, number> = {};
      win.forEach((d) => d.tags.forEach((t) => (c[t] = (c[t] || 0) + 1)));
      const tk = Object.entries(c).sort((a, b) => b[1] - a[1])[0]?.[0];
      best = { from: win[0].date, to: win[win.length - 1].date, m, tag: tk ? tagName(s, tk) : null };
    }
  }
  return best;
}

export const moodWord = (m: number) => MOODS[Math.max(0, Math.min(4, Math.round(m) - 1))].n;
