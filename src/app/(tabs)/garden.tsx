import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useMemo, useRef, useState } from 'react';
import { Modal, Platform, Pressable, Share, useWindowDimensions, View, ViewInstance } from 'react-native';
import * as Sharing from 'expo-sharing';
import { captureRef } from 'react-native-view-shot';
import * as ScreenOrientation from 'expo-screen-orientation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScrollView } from 'react-native';
import { Chip } from '../../components/Chip';
import { RitualsCard } from '../../components/Rituals';
import { ButterflySheet } from '../../components/ButterflySheet';
import { CritterIcon, PalDetail, PalManager } from '../../components/PalSheets';
import { List } from '../../components/ListRow';
import { BEE_T, beeLevel, byCount, LADY_T, ladyLevel } from '../../lib/critters';
import { daysBetween } from '../../lib/store';
import { MoodIcon } from '../../components/MoodIcon';
import { Sheet } from '../../components/Sheet';
import { Art, Button, Card, T, PaleInk } from '../../components/ui';
import { GardenView } from '../../garden/GardenView';
import { gardenState, GardenMsg } from '../../garden/state';
import { FlowerKind, miniFlowerSvg } from '../../lib/art';
import { catOf, MOODS, plural } from '../../lib/data';
import { success, toast } from '../../lib/feedback';
import { dayKey, slotNow, useStore } from '../../lib/store';
import { C, R } from '../../lib/theme';
import { ProTag } from '../../components/ProTag';

const fmtDate = (d: Date, o: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'long' }) => d.toLocaleDateString('en-AU', o);

// A simple share symbol: a tray with an arrow rising out of it.

const ROUND = { backgroundColor: 'rgba(255,255,255,.85)', borderRadius: 999, width: 36, height: 36, alignItems: 'center', justifyContent: 'center' } as const;
const ICON = (d: string) => `<svg viewBox="0 0 24 24"><path d="${d}" stroke="#2a3a31" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const FULL_ICON = ICON('M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5');
const SHARE_ICON = ICON('M12 3v12M7 8l5-5 5 5M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5');

export default function Garden() {
  const { s, pro, days, accent, saveCheckIn } = useStore();
  const [bfly, setBfly] = useState<number | null>(null);
  const [manage, setManage] = useState<'' | 'friends' | 'acts'>('');
  const [detail, setDetail] = useState<{ kind: 'friends' | 'acts'; id: string } | null>(null);
  const [msg, setMsg] = useState('');
  const [night, setNight] = useState(false);
  const [flowerId, setFlowerId] = useState<string | null>(null);
  const [full, setFull] = useState(false);
  const [shooting, setShooting] = useState(false);
  const fullOn = useRef(false);
  fullOn.current = full;
  const fullRef = useRef<ViewInstance>(null);
  const [land, setLand] = useState(false);
  const insets = useSafeAreaInsets();
  const state = useMemo(() => gardenState(s, pro, days), [s, pro, days]);
  const gState = useMemo(() => ({ ...state, shot: shooting }), [state, shooting]);
  const fullState = useMemo(() => ({ ...state, full: 1, land: land ? 1 : 0, padTop: land ? 4 : insets.top, shot: shooting }), [state, land, insets.top, shooting]);
  const exitFull = useCallback(() => {
    setFull(false);
    setLand(false);
    ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP).catch(() => {});
  }, []);
  const t = dayKey();
  const todays = s.checkIns.filter((c) => c.date === t);
  const mood = todays.length ? todays[todays.length - 1].mood : null;
  const slot = slotNow();
  const [hdrH, setHdrH] = useState(64);
  const { width: winW } = useWindowDimensions();
  // Casey: share a picture of the garden. The buttons hide while the picture is taken.
  const shotRef = useRef<ViewInstance>(null);
  const shareGarden = async () => {
    try {
      if (Platform.OS !== 'web' && (await Sharing.isAvailableAsync())) {
        setShooting(true);
        await new Promise((ok) => setTimeout(ok, 400));
        const uri = await captureRef((fullOn.current ? fullRef : shotRef) as never, { format: 'png', quality: 1, result: 'tmpfile' });
        setShooting(false);
        await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: 'Share your garden' });
        return;
      }
    } catch {
      setShooting(false);
    }
    Share.share({ message: 'My little garden is growing in Flutterbie: Mood Garden 🌼' }).catch(() => {});
  };
  const [pastSky, setPastSky] = useState(false); // scrolled below the garden: give the status bar a plain backing
  const greet = slot === 'evening' ? 'Good evening' : slot === 'afternoon' ? 'Good afternoon' : 'Good morning';

  const [skyDark, setSkyDark] = useState(false);
  const onMessage = useCallback((m: GardenMsg) => {
    if (m.type === 'status') {
      setMsg(m.msg);
      setNight(m.night);
      setSkyDark(!!m.dark);
    } else if (m.type === 'flower') setFlowerId(m.id);
    else if (m.type === 'bfly') setBfly(m.i);
    else if (m.type === 'bee') setDetail({ kind: 'friends', id: m.id });
    else if (m.type === 'lady') setDetail({ kind: 'acts', id: m.id });
    else if (m.type === 'share') shareGarden();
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
  const isMemory = (date: string) => pro && daysBetween(date, t) >= 365;
  const memory = pro ? s.flowers.find((f) => isMemory(f.date)) : undefined;
  const gold = !!flower && isMemory(flower.date);
  const counts: Record<string, number> = {};
  s.flowers.slice(-10).forEach((f) => (counts[f.cat] = (counts[f.cat] || 0) + 1));
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];

  return (
    <SafeAreaView edges={[]} style={{ flex: 1, backgroundColor: C.bg }}>
      <StatusBar style={(pastSky ? s.dark : skyDark || s.dark) ? 'light' : 'dark'} />
      <ScrollView
        contentContainerStyle={{ paddingBottom: 96 }}
        scrollEventThrottle={32}
        onScroll={(e) => {
          const past = e.nativeEvent.contentOffset.y > (winW * 420) / 390 + insets.top + Math.max(74, hdrH + 4) - insets.top - 8;
          if (past !== pastSky) setPastSky(past);
        }}>
        {/* The garden fills the top of the screen; the day, date and greeting sit in its sky. */}
        <View ref={shotRef} collapsable={false}>
          <GardenView state={gState} onMessage={onMessage} hero extraTop={insets.top + Math.max(74, hdrH + 4)} />
          {/* Date and support pill share a row; the greeting gets the full width below so big text never collides. */}
          <View pointerEvents="box-none" onLayout={(e) => setHdrH(Math.ceil(e.nativeEvent.layout.height))} style={{ position: 'absolute', top: insets.top + 10, left: 18, right: 18 }}>
            <View pointerEvents="box-none" style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <T weight="bold" numberOfLines={1} pointerEvents="none" style={{ flex: 1, color: skyDark ? '#d8def5' : '#4c5d53', fontSize: 14 }}>
                {fmtDate(new Date())}
              </T>
              {/* Casey: full screen then share, at the very top right of every garden view; hidden in the shared picture. */}
              {!shooting && (
                <>
                  <Pressable onPress={() => setFull(true)} accessibilityRole="button" accessibilityLabel="Full screen garden" style={ROUND}>
                    <Art xml={FULL_ICON} width={18} height={18} />
                  </Pressable>
                  <Pressable onPress={shareGarden} accessibilityRole="button" accessibilityLabel="Share a picture of your garden" style={ROUND}>
                    <Art xml={SHARE_ICON} width={18} height={18} />
                  </Pressable>
                </>
              )}
            </View>
            <T weight="heavy" pointerEvents="none" style={{ fontSize: 28, color: skyDark ? '#ffffff' : '#2a3a31' }}>
              {greet}
            </T>
          </View>
        </View>
        <View style={{ padding: 18, paddingTop: 10, gap: 14 }}>
        <T
          weight="semibold"
          style={{ color: C.soft, fontSize: 14, textAlign: 'center', textDecorationLine: /\bPro\b/.test(msg) ? 'underline' : 'none' }}
          onPress={/\bPro\b/.test(msg) ? () => router.push('/paywall') : undefined}
        >
          {msg}
        </T>

        <Pressable onPress={() => router.push('/support')} accessibilityRole="button" style={{ alignSelf: 'flex-start', backgroundColor: C.chip, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 7 }}>
          <T weight="bold" style={{ fontSize: 14 }}>
            Need support?
          </T>
        </Pressable>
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

        <RitualsCard />

        <Pressable onPress={() => router.push('/calm')} accessibilityRole="button">
          <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: accent.accs, alignItems: 'center', justifyContent: 'center' }}>
              <T weight="heavy" style={{ color: accent.acc2, fontSize: 20 }}>
                ◎
              </T>
            </View>
            <View style={{ flex: 1 }}>
              <T weight="bold">Breathe & relax</T>
              <T style={{ color: C.soft, fontSize: 14 }}>A calm breath or a short meditation</T>
            </View>
            <T style={{ color: C.soft, fontSize: 22 }}>›</T>
          </Card>
        </Pressable>

        <Button label="Plant a gratitude" onPress={() => router.push('/gratitude')} />

        {memory && (
          <Pressable onPress={() => setFlowerId(memory.id)} accessibilityRole="button">
            <PaleInk><Card style={{ backgroundColor: '#fff8d6', borderColor: '#f3e3a0', flexDirection: 'row', gap: 12, alignItems: 'center' }}>
              <Art xml={miniFlowerSvg(catOf(memory.cat).f as FlowerKind, true)} width={54} height={54} />
              <View style={{ flex: 1 }}>
                <T weight="bold">A memory bloom!</T>
                <T style={{ color: C.soft, fontSize: 14 }}>A flower from a year ago has turned gold. Tap to see it.</T>
              </View>
            </Card></PaleInk>
          </Pressable>
        )}

        <View style={{ flexDirection: 'row', gap: 10 }}>
          {([
            ['rose', 'Send a thank-you seed', '/seed', false],
            ['sun', 'Pressed flower album', '/album', !pro],
          ] as const).map(([f, lab, href, lock]) => (
            <Pressable key={href} onPress={() => (lock ? router.push('/paywall') : router.push(href))} accessibilityRole="button" style={{ flex: 1 }}>
              <Card style={{ gap: 4, flexGrow: 1 }}>
                <Art xml={miniFlowerSvg(f)} width={36} height={36} />
                <T weight="heavy">{lab}</T>
                {lock && (
                  <T weight="bold" style={{ color: accent.acc2, fontSize: 12 }}>
                    🔒 Pro
                  </T>
                )}
              </Card>
            </Pressable>
          ))}
        </View>


        {(['friends', 'acts'] as const).map((kind) => (
          <View key={kind} style={{ gap: 8 }}>
            <T weight="heavy" style={{ fontSize: 20, marginTop: 4 }}>
              {kind === 'friends' ? "Friends' bees" : 'Exercise ladybirds'}
            </T>
            {!pro && <View style={{ alignItems: 'flex-start' }}><ProTag /></View>}
            {pro ? (
              <List>
                {byCount(s[kind]).map((f) => (
                  <Pressable key={f.id} onPress={() => setDetail({ kind, id: f.id })} accessibilityRole="button" style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderBottomWidth: 1, borderBottomColor: C.border }}>
                    <CritterIcon kind={kind} f={f} night={night} size={34} />
                    <View style={{ flex: 1 }}>
                      <T weight="semibold">{f.name}</T>
                      <T style={{ color: C.soft, fontSize: 13 }}>
                        {kind === 'friends' ? BEE_T[beeLevel(f, night)] : LADY_T[ladyLevel(f, night)]} · {f.log.length}{' '}
                        {kind === 'friends' ? (f.log.length === 1 ? 'catch-up' : 'catch-ups') : f.log.length === 1 ? 'time' : 'times'}
                      </T>
                    </View>
                    <T style={{ color: C.soft, fontSize: 22 }}>›</T>
                  </Pressable>
                ))}
                <Pressable onPress={() => setManage(kind)} accessibilityRole="button" style={{ padding: 14 }}>
                  <T weight="semibold" style={{ color: accent.acc2 }}>
                    {kind === 'friends' ? '+ Add or edit friends' : '+ Add or edit activities'}
                  </T>
                </Pressable>
              </List>
            ) : (
              <Card style={{ gap: 4 }}>
                <T weight="bold">{kind === 'friends' ? 'A bee for every friend' : 'A ladybird for every kind of exercise'}</T>
                <T style={{ color: C.soft, fontSize: 14 }}>
                  {kind === 'friends' ? 'Bees buzz busier the more time you spend together.' : 'The more you do it, the busier it flies.'}
                </T>
              </Card>
            )}
          </View>
        ))}

        <T weight="heavy" style={{ fontSize: 20, marginTop: 4 }}>
          Garden notes
        </T>
        <Card>
          {top ? (
            <T style={{ lineHeight: 22 }}>
              Your garden's been mostly <T weight="bold">{catOf(top[0]).n.toLowerCase()}</T> flowers lately ({plural(catOf(top[0]).fn).toLowerCase()}).{' '}
              {top[0] === 'people' ? 'The people around you are clearly special.' : 'What a lovely thing to notice.'}
            </T>
          ) : (
            <T style={{ lineHeight: 22 }}>Your garden is ready for its first flower. Plant a gratitude, big or small, and watch it grow.</T>
          )}
          <T style={{ color: C.soft, fontSize: 14, marginTop: 6 }}>
            {s.flowers.length} {s.flowers.length === 1 ? 'flower' : 'flowers'} planted · tap any flower to read its entry
          </T>
        </Card>
        </View>
      </ScrollView>
      {pastSky && <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: insets.top, backgroundColor: C.bg }} />}

      <Modal visible={full} animationType="fade" statusBarTranslucent navigationBarTranslucent supportedOrientations={['portrait', 'landscape']} onRequestClose={exitFull}>
        <View ref={fullRef} collapsable={false} style={{ flex: 1 }}>
          <GardenView fill state={fullState} onMessage={onMessage} />
        </View>
      </Modal>

      <PalManager kind={manage || 'friends'} open={!!manage} onClose={() => setManage('')} night={night} />
      <PalDetail kind={detail?.kind || 'friends'} id={detail?.id || null} onClose={() => setDetail(null)} night={night} />
      <ButterflySheet i={bfly} onClose={() => setBfly(null)} />

      <Sheet open={!!flower} onClose={() => setFlowerId(null)} title="">
        {flower && (
          gold ? (
          <View style={{ alignItems: 'center', gap: 6 }}>
            <Art xml={miniFlowerSvg(catOf(flower.cat).f as FlowerKind, true)} width={130} height={130} />
            <T weight="bold" style={{ color: '#c9962a' }}>A memory bloom</T>
            <T weight="heavy" style={{ fontSize: 20, textAlign: 'center' }}>A year ago, you were grateful for…</T>
            <T weight="bold" style={{ fontSize: 19, textAlign: 'center' }}>"{flower.text}"</T>
            <T style={{ color: C.soft, fontSize: 14 }}>{fmtDate(new Date(flower.date + 'T12:00:00'), { day: 'numeric', month: 'long', year: 'numeric' })}</T>
            <View style={{ alignSelf: 'stretch', marginTop: 8 }}><Button label="Keep it golden" onPress={() => setFlowerId(null)} /></View>
          </View>
          ) : (
          <View style={{ alignItems: 'center', gap: 6 }}>
            <Art xml={miniFlowerSvg(catOf(flower.cat).f as FlowerKind)} width={110} height={110} />
            <T weight="heavy" style={{ color: C.soft, fontSize: 14 }}>
              {catOf(flower.cat).fn} · {catOf(flower.cat).n}
            </T>
            <T weight="heavy" style={{ fontSize: 22, textAlign: 'center' }}>
              "{flower.text}"
            </T>
            <T style={{ color: C.soft, fontSize: 14 }}>Planted {fmtDate(new Date(flower.date + 'T12:00:00'))}</T>
            <View style={{ alignSelf: 'stretch', marginTop: 8 }}>
              <Button
                label="Send as a thank-you seed"
                onPress={() => {
                  const k = flower.cat;
                  setFlowerId(null);
                  router.push({ pathname: '/seed', params: { cat: k } });
                }}
              />
            </View>
          </View>
          )
        )}
      </Sheet>
    </SafeAreaView>
  );
}
