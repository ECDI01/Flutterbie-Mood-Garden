import { Pressable, View } from 'react-native';
import { MoodScale, useStore } from '../lib/store';
import { COUNTRIES } from '../lib/support';
import { C } from '../lib/theme';
import { List, ListRow } from './ListRow';
import { MoodIcon } from './MoodIcon';
import { T } from './ui';

export function CountryList({ value, onPick }: { value: string; onPick: (code: string) => void }) {
  const { accent } = useStore();
  return (
    <List>
      {COUNTRIES.map((c, i) => (
        <ListRow
          key={c.code}
          title={c.name}
          last={i === COUNTRIES.length - 1}
          onPress={() => onPick(c.code)}
          right={value === c.code ? <T weight="heavy" style={{ color: accent.acc, fontSize: 18 }}>✓</T> : <View />}
        />
      ))}
    </List>
  );
}

export function ScalePicker({ value, onPick }: { value: MoodScale; onPick: (k: MoodScale) => void }) {
  const { accent } = useStore();
  return (
    <View style={{ gap: 10 }}>
      {(['faces', 'colours', 'emoji'] as MoodScale[]).map((k) => (
        <Pressable
          key={k}
          accessibilityRole="radio"
          accessibilityState={{ selected: value === k }}
          onPress={() => onPick(k)}
          style={{ backgroundColor: value === k ? accent.accs : C.card, borderWidth: 2, borderColor: value === k ? accent.acc : C.border, borderRadius: 15, padding: 14, gap: 8 }}>
          <T weight="bold" style={{ textTransform: 'capitalize' }}>
            {k}
          </T>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            {[0, 1, 2, 3, 4].map((l) => (
              <MoodIcon key={l} level={l} size={38} scale={k} />
            ))}
          </View>
        </Pressable>
      ))}
    </View>
  );
}
