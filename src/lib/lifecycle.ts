// Flutterbie's life cycle. Ages count check-in days only, so days off never undo anything.
import { caterpillarSvg, chrysalisSvg, butterflyOpenSvg, butterflySideSvg } from './art';
import { ensureGen, GENS, LIFE, Stage } from './data';

export type Member = { name: string; born: number; g: number; wing: number }; // born = check-in days count when hatched
export const FIRST: Member = { name: 'Flutterbie', born: 0, g: 0, wing: 0 };

export const ageOf = (m: Member, days: number) => days - m.born;
export const stageOf = (m: Member, days: number): Stage => {
  const a = ageOf(m, days);
  return a >= LIFE.flight ? 'flown' : a >= LIFE.butterfly ? 'butterfly' : a >= LIFE.chrysalis ? 'chrysalis' : 'caterpillar';
};
export const focus = (fam: Member[]) => fam[fam.length - 1];
export const nameOf = (m: Member) => m.name || 'Your new caterpillar';
export const STAGE_N: Record<Stage, string> = { caterpillar: 'Tiny caterpillar', chrysalis: 'Cosy chrysalis', butterfly: 'Butterfly', flown: 'Taken flight' };

// The day after the focus butterfly takes flight (its next check-in day), a new caterpillar hatches.
export function grow(fam: Member[], days: number, pro: boolean): Member[] {
  const out = [...fam];
  while (ageOf(focus(out), days) >= LIFE.flight + 1) {
    const f = focus(out);
    const g = pro ? nextFreeSet(out) : 0;
    ensureGen(g);
    out.push({ name: '', born: f.born + LIFE.flight + 1, g, wing: GENS[g].w });
  }
  return out;
}
// Pro default: an unused standard set first, then brand-new combinations.
export function nextFreeSet(fam: Member[]) {
  for (let k = 0; k < 5; k++) if (!fam.some((m) => m.g === k)) return k;
  return nextNew(fam);
}
export const nextNew = (fam: Member[]) => Math.max(5, GENS.length, ...fam.map((m) => m.g + 1));

export function mascotSvg(st: Stage, m: Member, opts: { sleep?: boolean; flying?: boolean } = {}) {
  ensureGen(m.g);
  if (st === 'caterpillar') return caterpillarSvg(!!opts.sleep, m.g);
  if (st === 'chrysalis') return chrysalisSvg(!!opts.sleep, m.g);
  const flying = opts.flying ?? st === 'flown';
  return flying ? butterflyOpenSvg(m.wing, !!opts.sleep) : butterflySideSvg(m.wing, !!opts.sleep);
}
