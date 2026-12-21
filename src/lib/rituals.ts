// Little rituals: small kind things the user does for themselves. Each grows a potted plant by how
// often it was done in the last 14 days. No streaks, and nothing ever wilts.
import { daysBetween, dayKey, Ritual } from './store';

export const RIT_LIB = [
  { k: 'water', n: 'Drink a glass of water' },
  { k: 'outside', n: 'Step outside for a bit' },
  { k: 'stretch', n: 'Gentle stretch' },
  { k: 'bed', n: 'Make the bed' },
  { k: 'read', n: 'Read for 10 minutes' },
  { k: 'tidy', n: 'Tidy one small thing' },
  { k: 'message', n: 'Message someone you like' },
  { k: 'winddown', n: 'Screen-free wind down' },
  { k: 'breakfast', n: 'Eat a proper breakfast' },
  { k: 'breathe', n: 'Three slow breaths' },
];
export const RIT_LV = ['Little seedling', 'Sprouting', 'Leafy and growing', 'In bloom'];
export const FREE_RITS = 3;

export const ritCount = (r: Ritual) => {
  const t = dayKey();
  return r.log.filter((d) => daysBetween(d, t) < 14).length;
};
export const ritLevel = (r: Ritual) => {
  const c = ritCount(r);
  return c >= 10 ? 3 : c >= 5 ? 2 : c >= 2 ? 1 : 0;
};

export function potSvg(lv: number, acc = '#e9799d') {
  const st = [6, 10, 14, 17][lv], t = 20 - st;
  const petals = [0, 72, 144, 216, 288].map((a) => `<ellipse cx="15" cy="${t - 2.6}" rx="2" ry="2.8" fill="${acc}" transform="rotate(${a} 15 ${t})"/>`).join('');
  return `<svg viewBox="0 0 30 34"><path d="M15 20V${t}" stroke="#5fae6e" stroke-width="2" stroke-linecap="round"/>${lv >= 1 ? `<path d="M15 ${20 - st * 0.4}q-6-1-7-5q6 0 7 4z" fill="#7cc58a"/>` : ''}${lv >= 2 ? `<path d="M15 ${20 - st * 0.68}q6-1 7-5q-6 0-7 4z" fill="#7cc58a"/>` : ''}${lv >= 3 ? `<g>${petals}<circle cx="15" cy="${t}" r="1.7" fill="#ffe08a"/></g>` : `<circle cx="15" cy="${t}" r="1.8" fill="#7cc58a"/>`}<path d="M8.5 23h13l-1.8 9h-9.4z" fill="#d9926a"/><rect x="7" y="20" width="16" height="4" rx="1.5" fill="#e6a47e"/></svg>`;
}
const lc = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);
export const ritKey = (r: Ritual) => 'r:' + r.id;
export const ritPhrase = (r: Ritual) => `days you ${lc(r.name)}`;
