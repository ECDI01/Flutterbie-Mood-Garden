// Colours and type taken from the approved clickable preview.
// No gradients anywhere; buttons are petal pink, green is only for plants.
const LIGHT = { bg: '#fbfdf9', card: '#ffffff', ink: '#2a3a31', soft: '#6c7d72', chip: '#eef6ef', border: '#e4efe6' };
const DARK = { bg: '#121a30', card: '#1c2642', ink: '#eef2ff', soft: '#a9b4d6', chip: '#25314f', border: '#2d3a5e' };
// Always-dark text for the few cards that keep a pale colour in both looks (memory bloom, seed card…).
export const INK = '#2a3a31';

export const C = {
  ...LIGHT,
  pink: '#f6a8c0',
  butter: '#ffe08a',
  sky: '#a8d8f0',
  leaf: '#7cc49a',
  leafDark: '#4f9a6d',
  plum: '#4a2a3a',
};

// Appearance (Settings): the app re-draws every screen after this changes.
export function applyAppearance(dark: boolean) {
  Object.assign(C, dark ? DARK : LIGHT);
}

export type ThemeKey = 'petal' | 'lavender' | 'sky' | 'coral' | 'honey';

export const THEMES: { k: ThemeKey; n: string; acc: string; acc2: string; accs: string; accd: string; accl: string; pro: boolean }[] = [
  { k: 'petal', n: 'Petal', acc: '#e9799d', acc2: '#b04a72', accs: '#ffe7ef', accd: '#4a2a3a', accl: '#f6a8c0', pro: false },
  { k: 'lavender', n: 'Lavender', acc: '#9b84d6', acc2: '#6a52a8', accs: '#efe9fb', accd: '#352b4f', accl: '#c9b8f0', pro: true },
  { k: 'sky', n: 'Sky', acc: '#4f9fd4', acc2: '#2f6f9c', accs: '#e3f2fb', accd: '#1f3448', accl: '#a8d8f0', pro: true },
  { k: 'coral', n: 'Coral', acc: '#ee8466', acc2: '#b5543a', accs: '#ffece5', accd: '#4a2b22', accl: '#ffb38a', pro: true },
  { k: 'honey', n: 'Honey', acc: '#d99a1e', acc2: '#93650c', accs: '#fff3d6', accd: '#463711', accl: '#ffe08a', pro: true },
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
