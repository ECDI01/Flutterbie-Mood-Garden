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
