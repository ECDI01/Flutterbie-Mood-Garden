import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, TextInput, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Chip } from '../components/Chip';
import { Art, Button, Card, T, PaleInk } from '../components/ui';
import { FlowerKind, miniFlowerSvg } from '../lib/art';
import { CATS, plural } from '../lib/data';
import { success, toast } from '../lib/feedback';
import { useStore } from '../lib/store';
import { C, F, R } from '../lib/theme';
import { goPro } from '../lib/goPro';
import { KeyboardScroll } from '../components/KeyboardScroll';

export default function Gratitude() {
  // Two flower cards across when phone text is large, so names never break mid-word (Casey, 23 Dec).
  const { width: winW, fontScale } = useWindowDimensions();
  const cols = winW / fontScale < 330 ? 2 : 3;
  const { s, pro, accent, plantGratitude } = useStore();
  const [text, setText] = useState('');
  const [cat, setCat] = useState('people');

  const plant = () => {
    const t = text.trim();
    if (!t) {
      toast('Write a few words about it first');
      return;
    }
    const c = CATS.find((x) => x.k === cat)!;
    const used = plantGratitude(cat, t);
    success();
    toast(used ? `Your rain bank gave the garden a growth spurt! 💧×${used}` : `A new ${c.fn.toLowerCase()} is planted 🌱`);
    router.back();
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <KeyboardScroll contentContainerStyle={{ padding: 20, gap: 14, paddingBottom: 40 }}>
        <View style={{ flexDirection: 'row' }}>
          <Chip label="Cancel" onPress={() => router.back()} />
        </View>
        <T weight="heavy" style={{ fontSize: 28 }}>
          What are you grateful for?
        </T>
        <T style={{ color: C.soft }}>Big or small, it all helps your garden grow.</T>
        <TextInput
          value={text}
          onChangeText={setText}
          multiline
          placeholder="Today I'm grateful for…"
          placeholderTextColor={C.soft}
          style={{ minHeight: 100, backgroundColor: C.card, borderRadius: R.button, borderWidth: 1, borderColor: C.border, padding: 14, fontFamily: F.regular, fontSize: 16, color: C.ink, textAlignVertical: 'top' }}
        />
        <T weight="heavy" style={{ fontSize: 20, marginTop: 6 }}>
          What kind of good thing is it?
        </T>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {CATS.map((c) => {
            const locked = c.pro && !pro;
            const on = cat === c.k;
            return (
              <Pressable
                key={c.k}
                accessibilityRole="button"
                accessibilityLabel={`${c.n}, ${plural(c.fn)}${locked ? ', Pro' : ''}`}
                accessibilityState={{ selected: on }}
                onPress={() => (locked ? goPro() : setCat(c.k))}
                style={{ width: cols === 2 ? '48.5%' : '31.5%', backgroundColor: C.card, borderRadius: 15, borderWidth: 2, borderColor: on ? accent.acc : C.border, paddingVertical: 10, paddingHorizontal: 4, alignItems: 'center' }}>
                <Art xml={miniFlowerSvg(c.f as FlowerKind)} width={52} height={52} />
                <T weight="heavy" numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.75} style={{ fontSize: 13, textAlign: 'center' }}>
                  {c.n}
                </T>
                <T numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75} style={{ fontSize: 12, color: C.soft }}>
                  {plural(c.fn)}{locked ? ' · Pro' : ''}
                </T>
              </Pressable>
            );
          })}
        </View>
        {s.rain > 0 && (
          <PaleInk><Card style={{ backgroundColor: '#eaf5ff', borderColor: '#d6ecff', flexDirection: 'row', gap: 10, alignItems: 'center' }}>
            <T style={{ fontSize: 24 }}>💧</T>
            <T style={{ fontSize: 14, flex: 1, lineHeight: 20 }}>
              Your rain bank holds <T weight="bold" style={{ fontSize: 14 }}>{s.rain}</T> {s.rain === 1 ? 'drop' : 'drops'} from harder days. This entry will give the whole garden a growth spurt.
            </T>
          </Card></PaleInk>
        )}
        <Button label="Plant it" onPress={plant} />
      </KeyboardScroll>
    </SafeAreaView>
  );
}
