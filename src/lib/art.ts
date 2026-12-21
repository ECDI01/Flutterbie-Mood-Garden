// Flutterbie artwork, ported as-is from the approved preview (SVG markup strings).
import { GENS, MOODS, WINGS } from './data';

function fbFace(cx: number, cy: number, sleep: boolean) {
  const eyes = sleep
    ? `<path d="M${cx - 6} ${cy} q3 3 6 0 M${cx + 1} ${cy} q3 3 6 0" stroke="#2f2a3a" stroke-width="2" fill="none" stroke-linecap="round"/>`
    : `<circle cx="${cx - 4}" cy="${cy}" r="2.6" fill="#2f2a3a"/><circle cx="${cx + 4}" cy="${cy}" r="2.6" fill="#2f2a3a"/><circle cx="${cx - 3.2}" cy="${cy - 1}" r=".9" fill="#fff"/><circle cx="${cx + 4.8}" cy="${cy - 1}" r=".9" fill="#fff"/>`;
  return (
    eyes +
    `<circle cx="${cx - 8}" cy="${cy + 4}" r="2.4" fill="#ff9fb8" opacity=".8"/><circle cx="${cx + 8}" cy="${cy + 4}" r="2.4" fill="#ff9fb8" opacity=".8"/><path d="M${cx - 2.5} ${cy + 5} q2.5 2.5 5 0" stroke="#2f2a3a" stroke-width="1.6" fill="none" stroke-linecap="round"/>`
  );
}

export function caterpillarSvg(sleep = false, g = 0) {
  const C = (GENS[g] || GENS[0]).c;
  const segs = [22, 38, 54, 70]
    .map(
      (x, i) =>
        `<circle cx="${x}" cy="56" r="13" fill="${i % 2 ? C[1] : C[0]}"/><circle cx="${x - 3}" cy="51" r="4" fill="#fff" opacity=".35"/><rect x="${x - 3}" y="66" width="6" height="6" rx="3" fill="${C[2]}"/>`,
    )
    .join('');
  return `<svg viewBox="0 0 120 80">${segs}<path d="M84 30 Q80 14 74 12 M96 30 Q100 14 106 12" stroke="${C[2]}" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="74" cy="12" r="3.4" fill="#f6a8c0"/><circle cx="106" cy="12" r="3.4" fill="#f6a8c0"/><circle cx="90" cy="45" r="18" fill="${C[1]}"/>${fbFace(90, 44, sleep)}</svg>`;
}

export function chrysalisSvg(sleep = false, g = 0) {
  const C = (GENS[g] || GENS[0]).h;
  return `<svg viewBox="0 0 100 120"><defs><linearGradient id="cg${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C[0]}"/><stop offset="1" stop-color="${C[1]}"/></linearGradient></defs><path d="M10 8 Q50 0 90 10" stroke="#8a6a4a" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M76 8 q8 -8 16 -4 q-6 8 -16 4z" fill="#7cc49a"/><line x1="50" y1="5" x2="50" y2="20" stroke="#8a6a4a" stroke-width="2"/><path d="M50 18 C76 30 78 82 50 112 C22 82 24 30 50 18Z" fill="url(#cg${g})"/><path d="M30 70 Q50 78 70 70 M33 88 Q50 95 67 88" stroke="#e8c26b" stroke-width="2.4" fill="none" opacity=".8"/><circle cx="62" cy="40" r="4" fill="#fff" opacity=".5"/>${fbFace(50, 52, true)}</svg>`;
}

export function butterflySideSvg(w = 0, sleep = false) {
  const W = WINGS[w] || WINGS[0];
  return `<svg viewBox="0 0 100 100"><path d="M46 62 C28 52 20 72 30 82 C38 90 49 77 50 64Z" fill="${W.b}"/><circle cx="34" cy="75" r="2.8" fill="${W.d}" opacity=".8"/><path d="M47 61 C34 32 44 6 66 8 C82 10 78 34 61 59Z" fill="${W.a}"/><path d="M52 56 C46 38 52 20 64 16" stroke="${W.d}" stroke-width="1.4" fill="none" opacity=".5"/><circle cx="62" cy="24" r="4.2" fill="${W.d}" opacity=".85"/><circle cx="67" cy="37" r="2.6" fill="${W.d}" opacity=".85"/><path d="M46 67 L42 77 M54 68 L54 78 M62 67 L66 77" stroke="#6d5a86" stroke-width="2" stroke-linecap="round"/><rect x="32" y="58" width="44" height="11" rx="5.5" fill="#6d5a86"/><path d="M42 59 v9 M50 59 v9 M58 59 v9" stroke="#5a4870" stroke-width="1.2" opacity=".6"/><path d="M80 49 Q84 38 92 33 M76 49 Q77 38 83 30" stroke="#6d5a86" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="92" cy="33" r="3" fill="${W.a}"/><circle cx="83" cy="30" r="3" fill="${W.a}"/><circle cx="80" cy="58" r="10.5" fill="#7f6b98"/>${sleep ? '<path d="M81 56 q3 3 6 0" stroke="#2f2a3a" stroke-width="2" fill="none" stroke-linecap="round"/>' : '<circle cx="84" cy="56" r="2.7" fill="#2f2a3a"/><circle cx="85" cy="55" r=".9" fill="#fff"/>'}<circle cx="85" cy="62.5" r="2.3" fill="#ff9fb8" opacity=".8"/><path d="M82 63.5 q2.5 2 5 0" stroke="#2f2a3a" stroke-width="1.5" fill="none" stroke-linecap="round"/></svg>`;
}

// Open wings are only for flying butterflies.
export function butterflyOpenSvg(w = 0, sleep = false) {
  const W = WINGS[w] || WINGS[0];
  const wing = `<path d="M50 46 C34 10 4 14 9 40 C12 56 36 58 50 52Z" fill="${W.a}"/><path d="M50 53 C36 56 16 68 26 84 C36 94 48 74 50 60Z" fill="${W.b}"/><circle cx="24" cy="34" r="5" fill="${W.d}" opacity=".85"/><circle cx="33" cy="24" r="3" fill="${W.d}" opacity=".85"/><circle cx="33" cy="72" r="3.5" fill="${W.d}" opacity=".8"/>`;
  return `<svg viewBox="0 0 100 100"><g>${wing}</g><g transform="translate(100 0) scale(-1 1)">${wing}</g><rect x="45" y="40" width="10" height="34" rx="5" fill="#6d5a86"/><path d="M47 28 Q42 16 36 13 M53 28 Q58 16 64 13" stroke="#6d5a86" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="36" cy="13" r="3.2" fill="${W.a}"/><circle cx="64" cy="13" r="3.2" fill="${W.a}"/><circle cx="50" cy="34" r="11" fill="#7f6b98"/>${fbFace(50, 33, sleep)}</svg>`;
}

export function moodFaceSvg(l: number) {
  const c = MOODS[l].c;
  const my = ['M17 35 Q25 28 33 35', 'M17 34 Q25 30 33 34', 'M17 33 L33 33', 'M17 31 Q25 37 33 31', 'M15 30 Q25 41 35 30'][l];
  return `<svg viewBox="0 0 50 50"><circle cx="25" cy="25" r="23" fill="${c}"/><circle cx="18" cy="21" r="2.8" fill="#2f3b45"/><circle cx="32" cy="21" r="2.8" fill="#2f3b45"/><circle cx="12" cy="29" r="3.5" fill="#fff" opacity=".35"/><circle cx="38" cy="29" r="3.5" fill="#fff" opacity=".35"/><path d="${my}" stroke="#2f3b45" stroke-width="2.6" fill="none" stroke-linecap="round"/></svg>`;
}
