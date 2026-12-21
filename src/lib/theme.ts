// Colours and type taken from the approved clickable preview.
// No gradients anywhere; buttons are petal pink, green is only for plants.
export const C = {
  bg: '#fbfdf9',
  card: '#ffffff',
  ink: '#2a3a31',
  soft: '#6c7d72',
  chip: '#eef6ef',
  border: '#e4efe6',
  pink: '#f6a8c0',
  butter: '#ffe08a',
  sky: '#a8d8f0',
  leaf: '#7cc49a',
  leafDark: '#4f9a6d',
  plum: '#4a2a3a',
};

export type ThemeKey = 'petal' | 'lavender' | 'sky' | 'coral' | 'honey';

export const THEMES: { k: ThemeKey; n: string; acc: string; acc2: string; accs: string; pro: boolean }[] = [
  { k: 'petal', n: 'Petal', acc: '#e9799d', acc2: '#b04a72', accs: '#ffe7ef', pro: false },
  { k: 'lavender', n: 'Lavender', acc: '#9b84d6', acc2: '#6a52a8', accs: '#efe9fb', pro: true },
  { k: 'sky', n: 'Sky', acc: '#4f9fd4', acc2: '#2f6f9c', accs: '#e3f2fb', pro: true },
  { k: 'coral', n: 'Coral', acc: '#ee8466', acc2: '#b5543a', accs: '#ffece5', pro: true },
  { k: 'honey', n: 'Honey', acc: '#d99a1e', acc2: '#93650c', accs: '#fff3d6', pro: true },
];

export const F = {
  regular: 'Figtree_400Regular',
  medium: 'Figtree_500Medium',
  semibold: 'Figtree_600SemiBold',
  bold: 'Figtree_700Bold',
  heavy: 'Figtree_800ExtraBold',
};

// Corner rounding: the preview reduced everything by 25%.
export const R = { card: 15, button: 12, pill: 999 };
