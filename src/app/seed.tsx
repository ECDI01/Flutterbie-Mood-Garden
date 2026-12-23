import { router, useLocalSearchParams } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { useRef, useState } from 'react';
import { Platform, Pressable, ViewInstance, Share, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { captureRef } from 'react-native-view-shot';
import { Chip } from '../components/Chip';
import { Art, Button, T, PaleInk } from '../components/ui';
import { butterflyOpenSvg, FlowerKind, miniFlowerSvg } from '../lib/art';
import { catOf, CATS } from '../lib/data';
import { toast } from '../lib/feedback';
import { focus } from '../lib/lifecycle';
import { useStore } from '../lib/store';
import { C, F, R } from '../lib/theme';
import { KeyboardScroll } from '../components/KeyboardScroll';

// A thank-you seed: a little flower card for someone you're grateful for. Free for everyone (Pro flowers need Pro).
export default function Seed() {
  const { s, pro } = useStore();
  const q = useLocalSearchParams<{ to?: string; cat?: string }>();
  const start = q.cat && (!catOf(q.cat).pro || pro) ? q.cat : 'people';
  const [to, setTo] = useState(q.to ?? '');
  const [why, setWhy] = useState('');
  const [cat, setCat] = useState<string>(start);
  const card = useRef<ViewInstance>(null);
  const c = catOf(cat);
  const words = `I planted this ${c.fn.toLowerCase()} for you because ${why.trim() ? why.trim().replace(/[.!?]*$/, (m) => m || '.') : '…'}`;

  const share = async () => {
    if (!why.trim()) {
      toast('Add a few words about why first');
      return;
    }
    const text = `A thank-you seed for ${to.trim() || 'you'} 🌱\n${words}\n\nGrown in Flutterbie: Mood Garden`;
    try {
      if (Platform.OS !== 'web' && (await Sharing.isAvailableAsync())) {
        const uri = await captureRef(card as never, { format: 'png', quality: 1, result: 'tmpfile' });
        await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: 'Send your thank-you seed' });
        return;
      }
    } catch {
      // fall back to sharing the words
    }
    Share.share({ message: text }).catch(() => {});
  };

  const input = { backgroundColor: C.card, borderRadius: R.button, borderWidth: 1, borderColor: C.border, padding: 14, fontFamily: F.regular, fontSize: 16, color: C.ink } as const;
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <KeyboardScroll contentContainerStyle={{ padding: 20, gap: 12, paddingBottom: 40 }}>
        <Pressable onPress={() => router.back()} accessibilityRole="button" style={{ alignSelf: 'flex-start', paddingVertical: 6 }}>
          <T weight="semibold" style={{ color: C.soft }}>
            ‹ Back
          </T>
        </Pressable>
        <T weight="heavy" style={{ fontSize: 28 }}>
          Send a thank-you seed
        </T>
        <T style={{ color: C.soft, marginTop: -4 }}>Make a little flower card for someone you're grateful for.</T>

        <PaleInk><View ref={card} collapsable={false} style={{ borderRadius: 20, padding: 22, backgroundColor: '#fff6dc', alignItems: 'center', gap: 4 }}>
          <T weight="heavy" style={{ fontSize: 14, color: '#8a6a7a' }}>
            A thank-you seed for
          </T>
          <T weight="bold" style={{ fontSize: 30, lineHeight: 34, textAlign: 'center' }}>
            {to.trim() || 'someone special'}
          </T>
          <Art xml={miniFlowerSvg(c.f as FlowerKind)} width={130} height={130} />
          <T weight="bold" style={{ fontSize: 17, lineHeight: 24, textAlign: 'center' }}>
            {words}
          </T>
          {/* Footer in three rows: butterfly, "Grown in", app name (Casey, 23 Dec). */}
          <View style={{ alignItems: 'center', gap: 2, marginTop: 10 }}>
            <Art xml={butterflyOpenSvg(focus(s.fam).wing)} width={30} height={30} />
            <T weight="semibold" style={{ fontSize: 12, color: '#8a7a8a', textAlign: 'center' }}>
              Grown in
            </T>
            <T weight="heavy" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6} style={{ fontSize: 13, color: '#8a7a8a', textAlign: 'center' }}>
              Flutterbie: Mood Garden
            </T>
          </View>
        </View></PaleInk>

        <T weight="heavy" style={{ fontSize: 20, marginTop: 8 }}>
          Who is it for?
        </T>
        <TextInput value={to} onChangeText={setTo} placeholder="Their name" placeholderTextColor={C.soft} maxLength={40} style={input} />
        <T weight="heavy" style={{ fontSize: 20, marginTop: 4 }}>
          Because…
        </T>
        <TextInput
          value={why}
          onChangeText={setWhy}
          multiline
          maxLength={200}
          placeholder="you always know how to make me laugh"
          placeholderTextColor={C.soft}
          style={{ ...input, minHeight: 90, textAlignVertical: 'top' }}
        />
        <T weight="heavy" style={{ fontSize: 20, marginTop: 4 }}>
          Pick a flower
        </T>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {CATS.filter((k) => !k.pro || pro).map((k) => (
            <Chip key={k.k} label={k.fn} on={cat === k.k} onPress={() => setCat(k.k)} />
          ))}
        </View>
        <View style={{ height: 8 }} />
        <Button label="Share card" onPress={share} />
      </KeyboardScroll>
    </SafeAreaView>
  );
}
