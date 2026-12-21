import { Pressable } from 'react-native';
import { goPro } from '../lib/goPro';
import { useStore } from '../lib/store';
import { T } from './ui';

// A small "🔒 Pro" label that opens the Pro page.
export function ProTag({ onBeforeOpen }: { onBeforeOpen?: () => void }) {
  const { accent } = useStore();
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel="Part of Flutterbie Pro. Opens the Pro page"
      hitSlop={10}
      onPress={() => {
        onBeforeOpen?.();
        goPro();
      }}
      style={{ backgroundColor: accent.accs, borderRadius: 999, paddingHorizontal: 9, paddingVertical: 2, alignSelf: 'center' }}
    >
      <T weight="bold" style={{ color: accent.acc2, fontSize: 12 }}>
        🔒 Pro
      </T>
    </Pressable>
  );
}
