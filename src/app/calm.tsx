import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Chip } from '../components/Chip';
import { Card, T } from '../components/ui';
import { CALM, Calm, CALM_LEN, RELAX } from '../lib/calm';
import { daysBetween, dayKey, useStore } from '../lib/store';
import { C } from '../lib/theme';
import { goPro } from '../lib/goPro';

function Tracker() {
  const { s, pro, accent } = useStore();
  const t = dayKey();
  const L = s.calmLog;
  const wk = L.filter((x) => daysBetween(x.date, t) < 7);
  const mins = wk.reduce((a, x) => a + x.min, 0);
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const k = dayKey(d);
    return { lab: d.toLocaleDateString('en-AU', { weekday: 'narrow' }), m: L.filter((x) => x.date === k).reduce((a, x) => a + x.min, 0) };
  });
  const mx = Math.max(5, ...days.map((x) => x.m));
  const rated = L.filter((x) => x.b && x.a);
  const lift = rated.length ? rated.reduce((a, x) => a + (x.a - x.b), 0) / rated.length : 0;
  const by: Record<string, number[]> = {};
  rated.forEach((x) => (by[x.k] ||= []).push(x.a - x.b));
  const best = Object.entries(by)
    .map(([k, v]) => ({ k, n: v.length, v: v.reduce((a, b) => a + b, 0) / v.length }))
    .sort((a, b) => b.v - a.v || b.n - a.n)
    .slice(0, 3);
  return (
    <Card style={{ gap: 6 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <T weight="bold" style={{ fontSize: 18 }}>
          Your calm time
        </T>
        <T style={{ color: C.soft, fontSize: 13 }}>Last 7 days</T>
      </View>
      <T>
        <T weight="bold">
          {mins} minute{mins === 1 ? '' : 's'}
        </T>{' '}
        over {wk.length} session{wk.length === 1 ? '' : 's'}. Every minute counts.
      </T>
      <View style={{ flexDirection: 'row', gap: 4, marginTop: 4 }}>
        {days.map((d, i) => (
          <View key={i} style={{ flex: 1, alignItems: 'center' }}>
            <View style={{ height: 56, justifyContent: 'flex-end' }}>
              <View style={{ width: 16, borderRadius: 6, backgroundColor: d.m ? accent.acc : C.chip, height: d.m ? Math.max(8, (d.m / mx) * 56) : 6 }} />
            </View>
            <T style={{ fontSize: 11, color: C.soft, marginTop: 4 }}>{d.lab}</T>
          </View>
        ))}
      </View>
      {!!rated.length && (
        <T style={{ fontSize: 14 }}>
          You usually feel <T weight="bold">{lift >= 0.5 ? 'calmer' : 'about the same'}</T> afterwards{lift >= 0.5 ? ` (about ${lift.toFixed(1)} steps on the scale)` : ''}.
        </T>
      )}
      {pro ? (
        <View style={{ marginTop: 8, gap: 4 }}>
          <T weight="heavy">What relaxes you most</T>
          <T style={{ color: C.soft, fontSize: 13 }}>How much calmer you felt afterwards, on average.</T>
          {best.length ? (
            best.map((b) => (
              <View key={b.k} style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
                <T>{CALM.find((x) => x.k === b.k)?.n ?? b.k}</T>
                <T weight="bold" style={{ color: accent.acc2 }}>
                  +{b.v.toFixed(1)} step{b.v >= 1.5 ? 's' : ''} calmer
                </T>
              </View>
            ))
          ) : (
            <T style={{ color: C.soft, fontSize: 14 }}>Rate how you feel before and after a few times to see this.</T>
          )}
          <T style={{ color: C.soft, fontSize: 13, marginTop: 6 }}>
            {L.length} session{L.length === 1 ? '' : 's'} and {L.reduce((a, x) => a + x.min, 0)} calm minutes in total.
          </T>
        </View>
      ) : (
        <T style={{ color: C.soft, fontSize: 13, marginTop: 4, textDecorationLine: 'underline' }} onPress={goPro}>
          Pro shows which exercises relax you most, plus your full history.
        </T>
      )}
    </Card>
  );
}

export default function CalmScreen() {
  const { s, pro, update, accent } = useStore();
  const [before, setBefore] = useState(0);
  const min = !pro && s.calmMin > 1 ? 1 : s.calmMin;
  const start = (c: Calm) => {
    if (c.pro && !pro) return router.push('/paywall');
    router.push({ pathname: '/calmplay', params: { k: c.k, b: String(before) } });
  };
  const item = (c: Calm, i: number, all: Calm[]) => (
    <Pressable
      key={c.k}
      onPress={() => start(c)}
      accessibilityRole="button"
      style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 14, borderBottomWidth: i < all.length - 1 ? 1 : 0, borderColor: C.border }}
    >
      <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: accent.accs, alignItems: 'center', justifyContent: 'center' }}>
        <T weight="heavy" style={{ color: accent.acc2, fontSize: 18 }}>
          {c.t === 'b' ? '◎' : '❀'}
        </T>
      </View>
      <View style={{ flex: 1 }}>
        {/* Title always on one line: the text shrinks to fit (Casey, 23 Dec). */}
        <T weight="bold" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.5}>
          {c.n}
        </T>
        <T style={{ color: C.soft, fontSize: 13, lineHeight: 18 }}>{c.d}</T>
      </View>
      {c.pro && !pro ? (
        // Locked: the Pro padlock sits where the arrow would be.
        <View style={{ alignItems: 'center', backgroundColor: accent.accs, borderRadius: 10, paddingHorizontal: 7, paddingVertical: 4 }}>
          <T maxFontSizeMultiplier={1.3} style={{ fontSize: 14 }}>🔒</T>
          <T weight="bold" maxFontSizeMultiplier={1.3} style={{ fontSize: 11, color: accent.acc2 }}>
            Pro
          </T>
        </View>
      ) : (
        <T style={{ color: C.soft, fontSize: 22 }}>›</T>
      )}
    </Pressable>
  );
  const list = (t: 'b' | 'm') => {
    const all = CALM.filter((c) => c.t === t);
    return <Card style={{ padding: 0, gap: 0 }}>{all.map((c, i) => item(c, i, all))}</Card>;
  };
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 12, paddingBottom: 40 }}>
        <Pressable onPress={() => router.back()} accessibilityRole="button" style={{ alignSelf: 'flex-start', paddingVertical: 6 }}>
          <T weight="semibold" style={{ color: C.soft }}>
            ‹ Garden
          </T>
        </Pressable>
        <T weight="heavy" style={{ fontSize: 28 }}>
          Breathe & relax
        </T>
        <T style={{ color: C.soft, marginTop: -6 }}>A few quiet minutes, whenever you need them.</T>
        <Tracker />
        <Card style={{ gap: 6 }}>
          <T weight="bold">How do you feel right now?</T>
          <T style={{ color: C.soft, fontSize: 13 }}>Optional. We'll ask again afterwards so you can see the difference.</T>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 }}>
            {RELAX.map((n, i) => (
              <Chip key={n} label={n} on={before === i + 1} onPress={() => setBefore(before === i + 1 ? 0 : i + 1)} />
            ))}
          </View>
        </Card>
        <T weight="bold" style={{ color: C.soft, fontSize: 14 }}>
          How long?
        </T>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {CALM_LEN.map(([m, p]) => (
            <Chip key={m} label={`${m} min${p && !pro ? ' 🔒' : ''}`} on={min === m} onPress={() => (p && !pro ? router.push('/paywall') : update({ calmMin: m }))} />
          ))}
        </View>
        <T weight="heavy" style={{ fontSize: 20, marginTop: 6 }}>
          Breathing
        </T>
        {list('b')}
        <T weight="heavy" style={{ fontSize: 20, marginTop: 6 }}>
          Guided meditations
        </T>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <T weight="bold" style={{ color: C.soft, fontSize: 14 }}>
            Voice
          </T>
          {(
            [
              ['f', 'Female'],
              ['m', 'Male'],
            ] as const
          ).map(([v, n]) => (
            <Chip key={v} label={n} on={s.voice === v} onPress={() => update({ voice: v })} />
          ))}
        </View>
        {list('m')}
        <T style={{ color: C.soft, fontSize: 13, lineHeight: 19 }}>
          Recorded voices are being added one by one; the others show gentle words on screen for now. If you ever feel light-headed, go back to breathing normally. These are for relaxing, not a treatment.
        </T>
      </ScrollView>
    </SafeAreaView>
  );
}
