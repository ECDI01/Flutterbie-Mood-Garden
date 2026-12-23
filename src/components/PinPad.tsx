import { Pressable, View } from 'react-native';
import { tap } from '../lib/feedback';
import { useStore } from '../lib/store';
import { C } from '../lib/theme';
import { T } from './ui';

export function PinDots({ n }: { n: number }) {
  const { accent } = useStore();
  return (
    <View style={{ flexDirection: 'row', gap: 14, justifyContent: 'center', marginVertical: 14 }}>
      {[0, 1, 2, 3].map((i) => (
        <View key={i} style={{ width: 15, height: 15, borderRadius: 8, borderWidth: 2, borderColor: accent.acc, backgroundColor: i < n ? accent.acc : 'transparent' }} />
      ))}
    </View>
  );
}

// A calm number pad. Calls onDone once four digits are in.
export function PinPad({ value, onChange, onDone, onSupport }: { value: string; onChange: (v: string) => void; onDone: (v: string) => void; onSupport?: () => void }) {
  const { accent } = useStore();
  const press = (k: string) => {
    tap();
    const v = k === 'del' ? value.slice(0, -1) : (value + k).slice(0, 4);
    onChange(v);
    if (v.length === 4 && k !== 'del') setTimeout(() => onDone(v), 150);
  };
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'];
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', width: 252, alignSelf: 'center', gap: 12, justifyContent: 'center' }}>
      {keys.map((k, i) =>
        k ? (
          <Pressable
            key={i}
            onPress={() => press(k)}
            accessibilityLabel={k === 'del' ? 'Delete' : k}
            style={({ pressed }) => ({ width: 72, height: 60, borderRadius: 16, backgroundColor: pressed ? C.border : C.card, borderWidth: 1, borderColor: C.border, alignItems: 'center', justifyContent: 'center' })}
          >
            <T weight="bold" style={{ fontSize: k === 'del' ? 18 : 24 }}>
              {k === 'del' ? '⌫' : k}
            </T>
          </Pressable>
        ) : onSupport ? (
          // The spare key opens free support services (Casey, 23 Dec). It never unlocks the app.
          <Pressable
            key={i}
            onPress={onSupport}
            accessibilityRole="button"
            accessibilityLabel="Need support?"
            style={({ pressed }) => ({ width: 72, height: 60, borderRadius: 16, backgroundColor: pressed ? accent.acc2 : accent.accs, alignItems: 'center', justifyContent: 'center' })}
          >
            <T weight="bold" maxFontSizeMultiplier={1.2} style={{ fontSize: 13, color: accent.acc2 }}>
              Support
            </T>
          </Pressable>
        ) : (
          <View key={i} style={{ width: 72, height: 60 }} />
        ),
      )}
    </View>
  );
}
