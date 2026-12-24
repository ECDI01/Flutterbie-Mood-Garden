import { router } from 'expo-router';
import { useMemo, useRef, useState } from 'react';
import * as Sharing from 'expo-sharing';
import { Platform, Pressable, ScrollView, ScrollViewInstance, Share, View, ViewInstance } from 'react-native';
import { captureRef } from 'react-native-view-shot';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MoodIcon } from '../components/MoodIcon';
import { ProLock } from '../components/ProLock';
import { Art, FontCap, PaleInk, T } from '../components/ui';
import { butterflyOpenSvg, FlowerKind, miniFlowerSvg } from '../lib/art';
import { catOf, plural, TAGS } from '../lib/data';
import { dayRecords, moodIndex } from '../lib/insights';
import { focus, mascotSvg, stageOf } from '../lib/lifecycle';
import { monthName, moodWord, recapFor, recapMonths } from '../lib/recap';
import { useStore } from '../lib/store';
import { C } from '../lib/theme';

const COLOURS = ['#f6a8c0', '#ffe08a', '#a8d8f0', '#c9dfa6', '#9fdcb4'];
const dayLabel = (d: string) => new Date(d + 'T12:00:00').toLocaleDateString('en-AU', { weekday: 'short', day: 'numeric' });

export default function RecapScreen() {
  const { s, pro, days: cDays, accent } = useStore();
  const days = useMemo(() => dayRecords(s), [s]);
  const months = useMemo(() => recapMonths(s), [s]);
  const [key, setKey] = useState(months[0]);
  const r = useMemo(() => recapFor(s, days, key), [s, days, key]);
  const [w, setW] = useState(0);
  const [page, setPage] = useState(0);
  const ref = useRef<ScrollViewInstance>(null);
  const m = focus(s.fam);
  const mon = monthName(key);
  const slideW = w * 0.88;
  const go = (p: number) => {
    const n = Math.max(0, Math.min(4, p));
    ref.current?.scrollTo({ x: n * (slideW + 12), animated: true });
    setPage(n);
  };
  // Casey: sharing the recap shares a picture of the cards, laid out two by two with a Flutterbie tile.
  const sheet = useRef<ViewInstance>(null);
  const [shot, setShot] = useState(false);
  const text = `My ${mon} in Flutterbie: ${r.days} check-in days${r.days ? `, mostly ${moodWord(r.avg).toLowerCase()}` : ''}, and ${r.flowers.n} new flower${r.flowers.n === 1 ? '' : 's'} in my garden.`;
  const share = async () => {
    try {
      if (Platform.OS !== 'web' && (await Sharing.isAvailableAsync())) {
        setShot(true);
        await new Promise((ok) => setTimeout(ok, 450));
        const uri = await captureRef(sheet as never, { format: 'png', quality: 1, result: 'tmpfile' });
        setShot(false);
        await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: `Share your ${mon} recap` });
        return;
      }
    } catch {
      setShot(false);
    }
    Share.share({ message: text }).catch(() => {});
  };

  const avgLine = !r.days
    ? 'Check in this month to see how it felt.'
    : r.prevAvg
      ? `${r.avg > r.prevAvg + 0.15 ? 'Up a little from' : r.avg < r.prevAvg - 0.15 ? 'A bit softer than' : 'About the same as'} ${monthName(prevOf(key))}.${r.gratBright ? ' Your gratitude days were your brightest.' : ''}`
      : r.gratBright
        ? 'Your gratitude days were your brightest.'
        : 'Every check-in helps your garden grow.';

  const slides: React.ReactNode[] = [
    <>
      <View>
        <T weight="heavy">Flutterbie presents</T>
        <T weight="bold" style={{ fontSize: 40, lineHeight: 44, marginTop: 8 }}>
          Your {mon}, in bloom
        </T>
      </View>
      <View style={{ alignSelf: 'center' }}>
        <Art xml={mascotSvg(stageOf(m, cDays), m, { flying: true })} width={150} height={130} />
      </View>
      <T weight="bold">Swipe to see your month</T>
    </>,
    <>
      <T weight="heavy">Your best day</T>
      {r.best ? (
        <View style={{ gap: 8 }}>
          <T weight="bold" style={{ fontSize: 48, lineHeight: 52 }}>
            {dayLabel(r.best.date)}
          </T>
          <T weight="bold" style={{ fontSize: 18, lineHeight: 24 }}>
            {bestLine(r.best, s)}
          </T>
        </View>
      ) : (
        <T weight="bold" style={{ fontSize: 18 }}>No check-ins yet this month. Your best day will show up here.</T>
      )}
      {r.best ? <MoodIcon level={moodIndex(r.best.m)} size={70} scale={s.scale} /> : <View />}
    </>,
    <>
      <T weight="heavy">Your top activities</T>
      <View>
        {r.top.length ? (
          r.top.map((t, i) => (
            <View key={t.n} style={{ marginVertical: 10, gap: 6 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 10 }}>
                <T weight="heavy" style={{ fontSize: 19, flex: 1 }}>
                  {i + 1}. {t.n}
                </T>
                <T weight="heavy" style={{ fontSize: 19, flexShrink: 0 }}>
                  {t.v} {t.v === 1 ? 'day' : 'days'}
                </T>
              </View>
              <View style={{ height: 12, borderRadius: 5, backgroundColor: 'rgba(255,255,255,.6)' }}>
                <View style={{ height: '100%', width: `${(t.v / r.top[0].v) * 100}%`, borderRadius: 5, backgroundColor: accent.acc }} />
              </View>
            </View>
          ))
        ) : (
          <T weight="bold" style={{ fontSize: 18 }}>Add a few tags when you check in and your favourites will show up here.</T>
        )}
      </View>
      <View />
    </>,
    <>
      <T weight="heavy">Average mood</T>
      <T weight="bold" style={{ fontSize: 64, lineHeight: 70 }}>
        {r.days ? moodWord(r.avg) : '—'}
      </T>
      <T weight="bold" style={{ fontSize: 18, lineHeight: 24 }}>
        {avgLine}
      </T>
    </>,
    <>
      <T weight="heavy">Garden growth</T>
      <View>
        <T weight="bold" style={{ fontSize: 54, lineHeight: 58 }}>
          +{r.flowers.n}
        </T>
        <T weight="heavy" style={{ fontSize: 20 }}>
          new {r.flowers.n === 1 ? 'flower' : 'flowers'}
        </T>
        <View style={{ flexDirection: 'row', marginTop: 10, flexWrap: 'wrap' }}>
          {r.flowers.kinds.map((f, i) => (
            <Art key={i} xml={miniFlowerSvg(f as FlowerKind)} width={46} height={46} />
          ))}
        </View>
      </View>
      <T weight="bold" style={{ lineHeight: 21 }}>
        {r.flowers.topCat ? growthLine(r.flowers.topCat) : 'Plant a gratitude and watch your garden grow.'}
      </T>
    </>,
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={{ paddingVertical: 20, gap: 14, paddingBottom: 40 }} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20 }}>
          <Pressable onPress={() => router.back()} accessibilityRole="button" style={{ paddingVertical: 6 }}>
            <T weight="semibold" style={{ color: C.soft }}>
              ‹ Insights
            </T>
          </Pressable>
          {pro && (
            <Pressable onPress={share} accessibilityRole="button" style={{ paddingVertical: 6, paddingHorizontal: 14, borderRadius: 999, backgroundColor: C.chip }}>
              <T weight="bold">Share</T>
            </Pressable>
          )}
        </View>
        <T weight="heavy" style={{ fontSize: 28, paddingHorizontal: 20 }}>
          Monthly recap
        </T>
        {pro && months.length > 1 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 20 }}>
            {months.map((k) => (
              <Pressable
                key={k}
                onPress={() => {
                  setKey(k);
                  go(0);
                }}
                style={{ paddingHorizontal: 14, paddingVertical: 7, borderRadius: 999, backgroundColor: k === key ? accent.acc : C.chip }}
              >
                <T weight="bold" style={{ color: k === key ? '#fff' : C.ink }}>
                  {monthName(k, 'short')} {k.slice(2, 4)}
                </T>
              </Pressable>
            ))}
          </ScrollView>
        )}
        <View style={{ paddingHorizontal: pro ? 0 : 20 }}>
          <ProLock title="Monthly recap" blurb="A little story of your month: your best day, top activities, average mood and how your garden grew. Part of Flutterbie Pro.">
            {w > 0 && (
              <ScrollView
                ref={ref}
                horizontal
                showsHorizontalScrollIndicator={false}
                snapToInterval={slideW + 12}
                decelerationRate="fast"
                contentContainerStyle={{ gap: 12, paddingHorizontal: (w - slideW) / 2 }}
                onMomentumScrollEnd={(e) => setPage(Math.round(e.nativeEvent.contentOffset.x / (slideW + 12)))}
              >
                {slides.map((sl, i) => (
                  <View key={i} style={{ width: slideW, minHeight: 440, borderRadius: 21, padding: 24, backgroundColor: COLOURS[i], justifyContent: 'space-between', gap: 16 }}>
                    <PaleInk>
                      <FontCap max={1.35}>{sl}</FontCap>
                    </PaleInk>
                  </View>
                ))}
              </ScrollView>
            )}
            <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 14 }}>
              <Arrow label="‹" hint="Previous" onPress={() => go(page - 1)} />
              <View style={{ flexDirection: 'row', gap: 6 }}>
                {slides.map((_, i) => (
                  <View key={i} style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: i === page ? accent.acc : C.chip }} />
                ))}
              </View>
              <Arrow label="›" hint="Next" onPress={() => go(page + 1)} />
            </View>
          </ProLock>
        </View>
      </ScrollView>
      {shot && (
        // Drawn off-screen only while the picture is being made.
        <View ref={sheet} collapsable={false} style={{ position: 'absolute', left: -10000, top: 0, width: 696, padding: 20, gap: 16, backgroundColor: '#fffdf8' }}>
          <PaleInk>
            <FontCap max={1}>
              <T weight="heavy" style={{ fontSize: 30, textAlign: 'center', marginVertical: 6 }}>
                My {mon} in bloom
              </T>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16 }}>
                {slides.map((sl, i) => (
                  <View key={i} style={{ width: 320, minHeight: 440, borderRadius: 21, padding: 24, backgroundColor: COLOURS[i], justifyContent: 'space-between', gap: 16 }}>
                    {sl}
                  </View>
                ))}
                <View style={{ width: 320, minHeight: 440, borderRadius: 21, padding: 24, backgroundColor: '#ffffff', borderWidth: 2, borderColor: '#f3e6ec', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                  <Art xml={butterflyOpenSvg(m.wing)} width={110} height={110} />
                  <T weight="semibold" style={{ fontSize: 18, color: '#8a7a8a', marginTop: 10 }}>
                    Grown in
                  </T>
                  <T weight="heavy" style={{ fontSize: 22, color: '#8a7a8a', textAlign: 'center' }}>
                    Flutterbie: Mood Garden
                  </T>
                </View>
              </View>
            </FontCap>
          </PaleInk>
        </View>
      )}
    </SafeAreaView>
  );
}

function Arrow({ label, hint, onPress }: { label: string; hint: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityLabel={hint} style={{ width: 44, height: 44, borderRadius: 13, backgroundColor: C.chip, alignItems: 'center', justifyContent: 'center' }}>
      <T weight="bold" style={{ fontSize: 22 }}>
        {label}
      </T>
    </Pressable>
  );
}

function prevOf(key: string) {
  const [y, m] = key.split('-').map(Number);
  const d = new Date(y, m - 2, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function bestLine(b: { tags: string[]; grats: number }, s: { customTags: { k: string; n: string }[] }) {
  const parts = b.tags.slice(0, 3).map((k) => ([...TAGS, ...s.customTags].find((t) => t.k === k)?.n ?? k).toLowerCase());
  if (b.grats) parts.push(`${b.grats === 1 ? 'one thing' : `${b.grats} things`} to be grateful for`);
  if (!parts.length) return 'A bright day, all on its own.';
  const txt = parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}` : parts[0];
  return txt.charAt(0).toUpperCase() + txt.slice(1) + '.';
}

function growthLine(cat: string) {
  const c = catOf(cat);
  const why: Record<string, string> = {
    people: 'the people in your life had a big month',
    nature: 'the outdoors kept you going',
    joys: 'little joys were everywhere',
    achieve: 'you got things done',
    growth: 'you kept learning',
    body: 'you looked after yourself',
    home: 'home felt cosy',
    pets: 'your animals brought you joy',
    kind: 'kindness was all around',
  };
  return `Mostly ${plural(c.fn).toLowerCase()}: ${why[c.k] ?? 'a lovely month'}.`;
}
