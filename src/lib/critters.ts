// Friend bees and exercise ladybirds (Pro). Same rules as the preview.
import { daysBetween, dayKey } from './store';

export type Pal = { id: string; name: string; added: string; log: string[] }; // log = dates together / done

export const sinceOf = (f: Pal) => {
  const t = dayKey();
  return Math.min(...[f.added, ...f.log].map((d) => daysBetween(d, t)));
};
const recentCount = (f: Pal) => f.log.filter((d) => daysBetween(d, dayKey()) < 14).length;
export function energy(f: Pal) {
  const since = f.log.length ? Math.min(...f.log.map((d) => daysBetween(d, dayKey()))) : 999;
  return Math.min(1, recentCount(f) / 5) * 0.7 + (since <= 2 ? 0.3 : since <= 6 ? 0.15 : 0);
}
export type BeeLv = 'busy' | 'potter' | 'doze' | 'grey' | 'away';
export function beeLevel(f: Pal, night: boolean): BeeLv {
  const sn = sinceOf(f);
  if (sn > 180) return 'away';
  if (sn > 90) return 'grey';
  if (night) return 'doze';
  const e = energy(f);
  return e >= 0.6 ? 'busy' : e >= 0.25 ? 'potter' : 'doze';
}
export const BEE_T: Record<BeeLv, string> = { busy: 'Buzzing about', potter: 'Pottering happily', doze: 'Having a cosy doze', grey: 'Resting low and quiet', away: 'Resting away from the garden' };

export type LadyLv = 'busy' | 'potter' | 'rest' | 'grey' | 'away';
export function ladyLevel(f: Pal, night: boolean): LadyLv {
  const sn = sinceOf(f);
  if (sn > 42) return 'away';
  if (sn > 21) return 'grey';
  if (night) return 'rest';
  const e = energy(f);
  return e >= 0.6 ? 'busy' : e >= 0.25 ? 'potter' : 'rest';
}
export const LADY_T: Record<LadyLv, string> = { busy: 'Zooming about', potter: 'Wandering gently', rest: 'Resting on the ground', grey: 'Having a long, quiet rest', away: 'Resting away from the garden' };

export const byCount = (list: Pal[]) => [...list].sort((a, b) => b.log.length - a.log.length);
export const lastText = (f: Pal) => {
  if (!f.log.length) return '';
  const since = Math.min(...f.log.map((d) => daysBetween(d, dayKey())));
  return since === 0 ? 'today' : since === 1 ? 'yesterday' : `${since} days ago`;
};
export const recent = recentCount;

export function beeSvg(sleep: boolean) {
  return `<svg viewBox="0 0 40 40"><ellipse cx="14" cy="12" rx="6" ry="8" fill="#fff" opacity=".85" stroke="#cfe6f5"/><ellipse cx="26" cy="12" rx="6" ry="8" fill="#fff" opacity=".85" stroke="#cfe6f5"/><ellipse cx="20" cy="25" rx="13" ry="10" fill="#ffcf3f"/><path d="M12 19 Q20 17 28 19 M9 26 Q20 24 31 26 M11 32 Q20 30 29 32" stroke="#5a4630" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".85"/>${sleep ? '<path d="M14 23 q2 2 4 0 M22 23 q2 2 4 0" stroke="#2f2a3a" stroke-width="1.6" fill="none" stroke-linecap="round"/>' : '<circle cx="16" cy="23" r="1.8" fill="#2f2a3a"/><circle cx="24" cy="23" r="1.8" fill="#2f2a3a"/>'}<circle cx="12" cy="27" r="1.8" fill="#ff9fb8" opacity=".8"/><circle cx="28" cy="27" r="1.8" fill="#ff9fb8" opacity=".8"/></svg>`;
}
export const LADY_SVG = `<svg viewBox="0 0 30 30"><ellipse cx="10" cy="12" rx="6" ry="8" fill="#fff" opacity=".7"/><ellipse cx="20" cy="12" rx="6" ry="8" fill="#fff" opacity=".7"/><circle cx="15" cy="6" r="4.5" fill="#2f2a3a"/><circle cx="15" cy="17" r="10" fill="#e8483f"/><path d="M15 7 V27" stroke="#2f2a3a" stroke-width="1.4"/><circle cx="10" cy="14" r="2" fill="#2f2a3a"/><circle cx="20" cy="14" r="2" fill="#2f2a3a"/><circle cx="11" cy="21" r="1.7" fill="#2f2a3a"/><circle cx="19" cy="21" r="1.7" fill="#2f2a3a"/><circle cx="11" cy="11" r="1.6" fill="#fff" opacity=".5"/></svg>`;
