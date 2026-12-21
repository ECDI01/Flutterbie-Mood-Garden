import { Platform } from 'react-native';

// Flutterbie app icon colours. Petal is the standard icon; the others are set up in app.json.
export const ICON_CHOICES = [
  { k: 'Petal', n: 'Petal', a: '#f6a8c0', b: '#ffe08a' },
  { k: 'Sky', n: 'Sky', a: '#a8d8f0', b: '#cfe9ff' },
  { k: 'Sunset', n: 'Sunset', a: '#ffb38a', b: '#ffd86b' },
  { k: 'Moonlight', n: 'Moonlight', a: '#c9b8f0', b: '#a8d8f0' },
  { k: 'Meadow', n: 'Meadow', a: '#9fdcb4', b: '#ffe08a' },
] as const;

export async function setAppIcon(k: string): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  try {
    const m = await import('expo-alternate-app-icons');
    if (!m.supportsAlternateIcons) return false;
    await m.setAlternateAppIcon(k === 'Petal' ? null : k);
    return true;
  } catch {
    return false;
  }
}
