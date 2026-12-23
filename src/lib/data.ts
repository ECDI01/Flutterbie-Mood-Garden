export const MOODS = [
  { n: 'Rough', c: '#8fa3c9', e: '😣' },
  { n: 'Low', c: '#9fcbe0', e: '😕' },
  { n: 'Okay', c: '#c9dfa6', e: '😐' },
  { n: 'Good', c: '#f6a8c0', e: '🙂' },
  { n: 'Great', c: '#ffd86b', e: '😄' },
];

// Butterfly colour sets. Free users always get set 0 (buttery yellow with Petal wings).
export const GENS = [
  { c: ['#ffe27a', '#fff0b3', '#e0b844'], h: ['#fff3c4', '#ffe0a3'], w: 0 },
  { c: ['#ffa97a', '#ffc4a0', '#e0814f'], h: ['#ffe0cc', '#ffd0e0'], w: 2 },
  { c: ['#b9a4ec', '#d3c6f5', '#8f78cc'], h: ['#e6ddfa', '#d6ecff'], w: 3 },
  { c: ['#84bfee', '#acd6f6', '#5b98cc'], h: ['#d6ecff', '#e0f7ea'], w: 1 },
  { c: ['#f39bb8', '#f8bfd1', '#cf7394'], h: ['#ffe3ec', '#fff3c4'], w: 4 },
];

export const WINGS = [
  { n: 'Petal', a: '#f6a8c0', b: '#ffe08a', d: '#fff' },
  { n: 'Sky', a: '#a8d8f0', b: '#cfe9ff', d: '#fff' },
  { n: 'Sunset', a: '#ffb38a', b: '#ffd86b', d: '#fff4d6' },
  { n: 'Moonlight', a: '#c9b8f0', b: '#a8d8f0', d: '#fffbe0' },
  { n: 'Meadow', a: '#9fdcb4', b: '#ffe08a', d: '#fff' },
];

// Life cycle, counted in check-in days (days without a check-in don't move anything).
export const LIFE = { chrysalis: 10, butterfly: 20, flight: 30 };
export type Stage = 'caterpillar' | 'chrysalis' | 'butterfly' | 'flown';
export const stageFor = (checkInDays: number): Stage =>
  checkInDays >= LIFE.flight ? 'flown' : checkInDays >= LIFE.butterfly ? 'butterfly' : checkInDays >= LIFE.chrysalis ? 'chrysalis' : 'caterpillar';

export const WHEEL = [
  { n: 'Joyful', c: '#ffd86b', s: ['Excited', 'Proud', 'Playful', 'Content'] },
  { n: 'Calm', c: '#a8e0c0', s: ['Peaceful', 'Relaxed', 'Grateful', 'Safe'] },
  { n: 'Tired', c: '#cdbfe8', s: ['Drained', 'Sleepy', 'Flat', 'Overloaded'] },
  { n: 'Sad', c: '#9fcbe0', s: ['Lonely', 'Disappointed', 'Hurt', 'Homesick'] },
  { n: 'Anxious', c: '#f7c59f', s: ['Worried', 'Nervous', 'Overwhelmed', 'Unsettled'] },
  { n: 'Frustrated', c: '#f6a8b8', s: ['Annoyed', 'Stuck', 'Irritated', 'Impatient'] },
];

export const TAGS = [
  { k: 'sleep', n: 'Good sleep' },
  { k: 'exercise', n: 'Exercise' },
  { k: 'work', n: 'Work' },
  { k: 'friends', n: 'Friends' },
  { k: 'weather', n: 'Sunshine' },
  { k: 'caffeine', n: 'Caffeine' },
  { k: 'outside', n: 'Time outside' },
  { k: 'family', n: 'Family' },
];

export const PROMPTS = [
  'What made you smile today, even a little?',
  'Who would you like to thank this week?',
  'What is something small that went right?',
  'What did your body need today?',
  'Describe a moment you would like to keep.',
  'What is one thing you are looking forward to?',
];

// Gratitude categories and their flowers. The first four are free.
export const CATS = [
  { k: 'people', n: 'People', f: 'rose', fn: 'Rose', pro: false },
  { k: 'nature', n: 'Nature', f: 'wild', fn: 'Wildflower', pro: false },
  { k: 'joys', n: 'Small joys', f: 'daisy', fn: 'Daisy', pro: false },
  { k: 'achieve', n: 'Achievements', f: 'sun', fn: 'Sunflower', pro: false },
  { k: 'growth', n: 'Learning & growth', f: 'tulip', fn: 'Tulip', pro: true },
  { k: 'body', n: 'Health & self-care', f: 'lavender', fn: 'Lavender', pro: true },
  { k: 'home', n: 'Home & comfort', f: 'bluebell', fn: 'Bluebell', pro: true },
  { k: 'pets', n: 'Pets & animals', f: 'poppy', fn: 'Poppy', pro: true },
  { k: 'kind', n: 'Kindness', f: 'forget', fn: 'Forget-me-not', pro: true },
] as const;

/** Flower name in the plural: Daisy -> Daisies, Poppy -> Poppies, Rose -> Roses. */
export const plural = (n: string) => (/[^aeiou]y$/i.test(n) ? n.slice(0, -1) + 'ies' : n + 's');
export const catOf = (k: string) => CATS.find((c) => c.k === k) || CATS[0];

// Names of the five standard colour sets (Free always uses the first, Buttercup).
export const SETN = ['Buttercup', 'Peach', 'Lilac', 'Sky', 'Rose'];

// Pro: beyond the five sets, each new caterpillar can get a brand-new, never-repeated
// colour combination (generated with the golden angle, as in the preview).
const hsl = (h: number, s: number, l: number) => `hsl(${Math.round(h) % 360} ${s}% ${l}%)`;
export function ensureGen(g: number) {
  while (GENS.length <= g) {
    const i = GENS.length, h = (25 + i * 137.508) % 360, h2 = (h + [120, 180, 240, 90, 150, 210][i % 6]) % 360;
    GENS.push({ c: [hsl(h, 70, 72), hsl(h2, 75, 84), hsl(h, 45, 50)], h: [hsl(h, 75, 90), hsl(h2, 75, 88)], w: i });
    while (WINGS.length < i) WINGS.push(WINGS[0]);
    WINGS[i] = { n: 'One of a kind', a: hsl(h, 70, 76), b: hsl(h2, 80, 78), d: '#fff' };
  }
}
