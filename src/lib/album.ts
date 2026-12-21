// Pressed flower album: each month, the user's biggest flower is gently pressed and kept.
import { Flower } from './store';
import { catOf } from './data';
import { miniFlowerSvg, FlowerKind } from './art';

export type Pressed = { key: string; f: Flower; done: boolean };

export function pressedFlowers(flowers: Flower[], now = new Date()): Pressed[] {
  const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const best: Record<string, Flower> = {};
  for (const f of flowers) {
    const k = f.date.slice(0, 7);
    // Biggest at its peak; ties go to the earliest planted.
    if (!best[k] || f.p > best[k].p) best[k] = f;
  }
  return Object.keys(best)
    .sort()
    .reverse()
    .map((key) => ({ key, f: best[key], done: key < thisMonth }));
}

export const monthLabel = (key: string) => {
  const [y, m] = key.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-AU', { month: 'long', year: 'numeric' });
};

const esc = (t: string) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string);

// A printable page: two pressed flowers per row on a cream background.
export function albumHtml(items: Pressed[]) {
  const cards = items
    .map(
      (p) => `<div class="card"><div class="fl">${miniFlowerSvg(catOf(p.f.cat).f as FlowerKind)}</div><div class="m">${monthLabel(p.key)}</div><div class="t">${esc(p.f.text)}</div></div>`,
    )
    .join('');
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
body{font-family:-apple-system,Roboto,sans-serif;color:#5b4a3a;margin:28px}
h1{font-size:26px;margin:0 0 4px;color:#2a3a31}p{margin:0 0 20px;color:#8a7a6a}
.g{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.card{background:#f8f1e4;border:6px solid #fffaf0;border-radius:12px;padding:14px;text-align:center;break-inside:avoid}
.fl svg{width:110px;height:110px;filter:saturate(.6) sepia(.25);opacity:.9}.m{font-weight:700;margin-top:4px}.t{font-style:italic;font-size:13px}
</style></head><body><h1>My pressed flower album</h1><p>Grown in Flutterbie: Mood Garden</p><div class="g">${cards}</div></body></html>`;
}
