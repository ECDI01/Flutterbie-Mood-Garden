import { router } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Modal, Pressable, View } from 'react-native';
import * as ScreenOrientation from 'expo-screen-orientation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScrollView } from 'react-native';
import { Chip } from '../../components/Chip';
import { ButterflySheet } from '../../components/ButterflySheet';
import { MoodIcon } from '../../components/MoodIcon';
import { Sheet } from '../../components/Sheet';
import { Art, Button, Card, T } from '../../components/ui';
import { GardenView } from '../../garden/GardenView';
import { gardenState, GardenMsg } from '../../garden/state';
import { FlowerKind, miniFlowerSvg } from '../../lib/art';
import { catOf, MOODS } from '../../lib/data';
import { success, toast } from '../../lib/feedback';
import { dayKey, slotNow, useStore } from '../../lib/store';
import { C, R } from '../../lib/theme';

const fmtDate = (d: Date, o: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'long' }) => d.toLocaleDateString('en-AU', o);

export default function Garden() {
  const { s, pro, days, accent, saveCheckIn } = useStore();
  const [bfly, setBfly] = useState<number | null>(null);
  const [msg, setMsg] = useState('');
  const [night, setNight] = useState(false);
  const [flowerId, setFlowerId] = useState<string | null>(null);
  const [full, setFull] = useState(false);
  const [land, setLand] = useState(false);
  const insets = useSafeAreaInsets();
  const state = useMemo(() => gardenState(s, pro, days), [s, pro, days]);
  const fullState = useMemo(() => ({ ...state, full: 1, land: land ? 1 : 0, padTop: land ? 4 : insets.top }), [state, land, insets.top]);
  const exitFull = useCallback(() => {
    setFull(false);
    setLand(false);
    ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP).catch(() => {});
  }, []);
  const t = dayKey();
  const todays = s.checkIns.filter((c) => c.date === t);
  const mood = todays.length ? todays[todays.length - 1].mood : null;
  const slot = slotNow();
  const greet = slot === 'evening' ? 'Good evening' : slot === 'afternoon' ? 'Good afternoon' : 'Good morning';

  const onMessage = useCallback((m: GardenMsg) => {
    if (m.type === 'status') {
      setMsg(m.msg);
      setNight(m.night);
    } else if (m.type === 'flower') setFlowerId(m.id);
    else if (m.type === 'bfly') setBfly(m.i);
    else if (m.type === 'full') setFull(true);
    else if (m.type === 'exit') exitFull();
    else if (m.type === 'land')
      setLand((l) => {
        ScreenOrientation.lockAsync(l ? ScreenOrientation.OrientationLock.PORTRAIT_UP : ScreenOrientation.OrientationLock.LANDSCAPE).catch(() => {});
        return !l;
      });
  }, [exitFull]);

  const quick = (level: number) => {
    const { low, showSupport } = saveCheckIn({ when: slot, mood: level, core: null, subs: [], tags: [], note: '', photo: null });
    success();
    if (!showSupport) toast(low ? `${MOODS[level - 1].n} logged. A little rain for the garden 💧` : `${MOODS[level - 1].n} logged · tap + to add more`);
  };

  const flower = s.flowers.find((f) => f.id === flowerId);
  const counts: Record<string, number> = {};
  s.flowers.slice(-10).forEach((f) => (counts[f.cat] = (counts[f.cat] || 0) + 1));
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={{ padding: 18, gap: 14, paddingBottom: 40 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View>
            <T weight="bold" style={{ color: C.soft, fontSize: 14 }}>
              {fmtDate(new Date())}
            </T>
            <T weight="heavy" style={{ fontSize: 28 }}>
              {greet}
            </T>
          </View>
          <Chip label="Need support?" onPress={() => router.push('/support')} />
        </View>

        <GardenView state={state} onMessage={onMessage} />
        <T weight="semibold" style={{ color: C.soft, fontSize: 14, textAlign: 'center' }}>
          {msg}
        </T>

        <Card style={{ gap: 10 }}>
          <T weight="bold">How are you, right now?</T>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            {MOODS.map((m, l) => (
              <Pressable
                key={m.n}
                onPress={() => quick(l + 1)}
                accessibilityRole="button"
                accessibilityLabel={`Log ${m.n}`}
                style={{ alignItems: 'center', gap: 3, padding: 4, borderRadius: R.button, borderWidth: 2, borderColor: mood === l + 1 ? accent.acc : 'transparent', backgroundColor: mood === l + 1 ? accent.accs : 'transparent' }}>
                <MoodIcon level={l} size={46} scale={s.scale} />
                <T weight="semibold" style={{ fontSize: 12 }}>
                  {m.n}
                </T>
              </Pressable>
            ))}
          </View>
          <T style={{ color: C.soft, fontSize: 13, textAlign: 'center' }}>One tap logs it. Add more detail with the + button.</T>
        </Card>

        <Button label="Plant a gratitude" onPress={() => router.push('/gratitude')} />

        <T weight="heavy" style={{ fontSize: 20, marginTop: 4 }}>
          Garden notes
        </T>
        <Card>
          {top ? (
            <T style={{ lineHeight: 22 }}>
              Your garden's been mostly <T weight="bold">{catOf(top[0]).n.toLowerCase()}</T> flowers lately ({catOf(top[0]).fn.toLowerCase()}s).{' '}
              {top[0] === 'people' ? 'The people around you are clearly special.' : 'What a lovely thing to notice.'}
            </T>
          ) : (
            <T style={{ lineHeight: 22 }}>Your garden is ready for its first flower. Plant a gratitude, big or small, and watch it grow.</T>
          )}
          <T style={{ color: C.soft, fontSize: 14, marginTop: 6 }}>
            {s.flowers.length} {s.flowers.length === 1 ? 'flower' : 'flowers'} planted · tap any flower to read its entry
          </T>
        </Card>
      </ScrollView>

      <Modal visible={full} animationType="fade" statusBarTranslucent navigationBarTranslucent supportedOrientations={['portrait', 'landscape']} onRequestClose={exitFull}>
        <GardenView fill state={fullState} onMessage={onMessage} />
      </Modal>

      <ButterflySheet i={bfly} onClose={() => setBfly(null)} />

      <Sheet open={!!flower} onClose={() => setFlowerId(null)} title="">
        {flower && (
          <View style={{ alignItems: 'center', gap: 6 }}>
            <Art xml={miniFlowerSvg(catOf(flower.cat).f as FlowerKind)} width={110} height={110} />
            <T weight="heavy" style={{ color: C.soft, fontSize: 14 }}>
              {catOf(flower.cat).fn} · {catOf(flower.cat).n}
            </T>
            <T weight="heavy" style={{ fontSize: 22, textAlign: 'center' }}>
              "{flower.text}"
            </T>
            <T style={{ color: C.soft, fontSize: 14 }}>Planted {fmtDate(new Date(flower.date + 'T12:00:00'))}</T>
          </View>
        )}
      </Sheet>
    </SafeAreaView>
  );
}
