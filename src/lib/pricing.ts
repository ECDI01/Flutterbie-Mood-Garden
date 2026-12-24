// Flutterbie Pro prices, approved by Casey on 21 Dec 2026 (match Daylio's store prices).
// At launch the real, local prices come from Google Play; these are shown in the tester app.
export type Plan = 'monthly' | 'yearly' | 'lifetime';
const AU = { cur: 'A$', monthly: 7.99, yearly: 59.99, lifetime: 119.99 };
const US = { cur: 'US$', monthly: 4.99, yearly: 35.99, lifetime: 71.99 };

export function pricesFor(country: string) {
  const p = country === 'AU' ? AU : US;
  const f = (n: number) => `${p.cur}${n.toFixed(2)}`;
  return {
    monthly: { n: 'Monthly', price: `${f(p.monthly)} / month`, sub: '' },
    yearly: { n: 'Yearly', price: `${f(p.yearly)} / year`, sub: `${f(p.yearly / 12)} a month · 7-day free trial` },
    lifetime: { n: 'Lifetime', price: `${f(p.lifetime)} once`, sub: 'Pay once, keep it forever' },
  } satisfies Record<Plan, { n: string; price: string; sub: string }>;
}

export const PRO_FEATURES = [
  '"What lifts you": how every activity and habit relates to your mood',
  'The gratitude effect and sleep patterns',
  'Year in Pixels and monthly recaps',
  'A one-of-a-kind colour for every new butterfly',
  'Friends\u2019 bees and exercise ladybirds',
  'Memory blooms and the pressed flower album',
  'All nine flower types',
  'Backups you can restore on a new phone',
  'Journal search and "On this day"',
  'Colour themes for buttons and highlights',
  'Use a password for App lock',
  'The week-in-moods home-screen widget',
];
