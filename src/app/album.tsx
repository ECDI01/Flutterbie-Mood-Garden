import { router } from 'expo-router';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { useMemo } from 'react';
import { Platform, Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ProLock } from '../components/ProLock';
import { Art, Button, T } from '../components/ui';
import { albumHtml, monthLabel, pressedFlowers } from '../lib/album';
import { FlowerKind, miniFlowerSvg } from '../lib/art';
import { catOf } from '../lib/data';
import { toast } from '../lib/feedback';
import { useStore } from '../lib/store';
import { C } from '../lib/theme';

export default function Album() {
  const { s, pro } = useStore();
  const items = useMemo(() => pressedFlowers(s.flowers), [s.flowers]);
  const done = items.filter((p) => p.done);

  const exportPdf = async () => {
    if (!done.length) {
      toast('Your first pressed flower arrives at the end of this month');
      return;
    }
    try {
      const html = albumHtml(done);
      if (Platform.OS === 'web') {
        await Print.printAsync({ html });
        return;
      }
      const { uri } = await Print.printToFileAsync({ html });
      await Sharing.shareAsync(uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: 'Your pressed flower album' });
    } catch {
      toast("Sorry, the album couldn't be made just now");
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 14, paddingBottom: 40 }}>
        <Pressable onPress={() => router.back()} accessibilityRole="button" style={{ alignSelf: 'flex-start', paddingVertical: 6 }}>
          <T weight="semibold" style={{ color: C.soft }}>
            ‹ Garden
          </T>
        </Pressable>
        <T weight="heavy" style={{ fontSize: 28 }}>
          Pressed flower album
        </T>
        <T style={{ color: C.soft, marginTop: -6 }}>Each month, your biggest flower is gently pressed and kept here.</T>
        <ProLock title="Pressed flower album" blurb="Each month your biggest flower is pressed and kept as a keepsake, with the words you planted it with. Export the album as a printable PDF. Part of Flutterbie Pro.">
          {items.length ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 }}>
              {items.map((p, i) => (
                <View
                  key={p.key}
                  style={{
                    width: '48%',
                    backgroundColor: '#f8f1e4',
                    borderRadius: 11,
                    borderWidth: 6,
                    borderColor: '#fffaf0',
                    borderStyle: p.done ? 'solid' : 'dashed',
                    padding: 8,
                    alignItems: 'center',
                    transform: [{ rotate: i % 2 ? '1.2deg' : '-1.2deg' }],
                  }}
                >
                  <View>
                    <Art xml={miniFlowerSvg(catOf(p.f.cat).f as FlowerKind)} width={84} height={84} />
                    {/* a soft cream wash gives the pressed, slightly faded look */}
                    <View style={{ position: 'absolute', inset: 0, backgroundColor: '#f8f1e4', opacity: 0.28 }} />
                  </View>
                  <T weight="bold" style={{ color: '#5b4a3a' }}>
                    {monthLabel(p.key)}
                  </T>
                  <T style={{ color: '#5b4a3a', fontSize: 12, fontStyle: 'italic', textAlign: 'center' }} numberOfLines={3}>
                    {p.done ? p.f.text : 'Still growing. Pressed at the end of the month.'}
                  </T>
                </View>
              ))}
            </View>
          ) : (
            <T style={{ color: C.soft }}>Plant a gratitude and your first pressed flower will appear here at the end of the month.</T>
          )}
          <Button label="Export printable PDF" onPress={exportPdf} />
        </ProLock>
      </ScrollView>
    </SafeAreaView>
  );
}
