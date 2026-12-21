import { Pressable } from 'react-native';
import { useStore } from '../lib/store';
import { C } from '../lib/theme';
import { T } from './ui';

export function Chip({ label, on, onPress, lock }: { label: string; on?: boolean; onPress: () => void; lock?: boolean }) {
  const { accent } = useStore();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: !!on }}
      style={{
        backgroundColor: on ? accent.acc : C.chip,
        borderRadius: 999,
        paddingVertical: 9,
        paddingHorizontal: 14,
        minHeight: 40,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
      }}>
      <T weight="semibold" style={{ color: on ? '#fff' : C.ink, fontSize: 15 }}>
        {label}
      </T>
      {lock && (
        <T weight="bold" style={{ fontSize: 11, color: accent.acc2, backgroundColor: accent.accs, paddingHorizontal: 6, borderRadius: 6, overflow: 'hidden' }}>
          Pro
        </T>
      )}
    </Pressable>
  );
}
