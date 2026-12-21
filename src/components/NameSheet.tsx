import { useEffect, useState } from 'react';
import { TextInput, View } from 'react-native';
import { caterpillarSvg } from '../lib/art';
import { useStore } from '../lib/store';
import { C, F, R } from '../lib/theme';
import { Chip } from './Chip';
import { ColourPicker } from './ColourPicker';
import { Sheet } from './Sheet';
import { Art, Button, T } from './ui';

// Naming a new caterpillar (2nd onwards; the first is always Flutterbie).
export function NameSheet({ i, onClose }: { i: number | null; onClose: () => void }) {
  const { s, pro, update } = useStore();
  const m = i != null ? s.fam[i] : null;
  const [name, setName] = useState('');
  useEffect(() => setName(m?.name || ''), [i]);
  return (
    <Sheet open={!!m} onClose={onClose} title="">
      {m && i != null && (
        <>
          <View style={{ alignItems: 'center', gap: 4 }}>
            <Art xml={caterpillarSvg(false, m.g)} width={150} height={100} />
            <T weight="heavy" style={{ fontSize: 22 }}>
              What should we name it?
            </T>
            <T style={{ color: C.soft, textAlign: 'center' }}>This little one will grow alongside your entries, all the way to wings.</T>
          </View>
          <TextInput
            value={name}
            onChangeText={setName}
            maxLength={20}
            placeholder="Type a name"
            placeholderTextColor={C.soft}
            style={{ backgroundColor: C.card, borderRadius: R.button, borderWidth: 1, borderColor: C.border, padding: 14, fontFamily: F.regular, fontSize: 16, color: C.ink }}
          />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {['Pip', 'Clover', 'Juniper', 'Maple', 'Willow', 'Bramble'].map((n) => (
              <Chip key={n} label={n} on={name === n} onPress={() => setName(n)} />
            ))}
          </View>
          {pro && (
            <>
              <T weight="heavy" style={{ fontSize: 17 }}>
                Colours
              </T>
              <ColourPicker i={i} onPro={onClose} />
            </>
          )}
          <Button
            label="Save name"
            onPress={() => {
              update({ fam: s.fam.map((x, k) => (k === i ? { ...x, name: name.trim() } : x)) });
              onClose();
            }}
          />
        </>
      )}
    </Sheet>
  );
}
