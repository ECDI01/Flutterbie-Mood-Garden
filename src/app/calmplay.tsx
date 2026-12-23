import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { useKeepAwake } from 'expo-keep-awake';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import RA, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Chip } from '../components/Chip';
import { Art, Bob, Button, T } from '../components/ui';
import { butterflyOpenSvg } from '../lib/art';
import { CALM, clipFor, RELAX } from '../lib/calm';
import { success } from '../lib/feedback';
import { focus } from '../lib/lifecycle';
import { useStore } from '../lib/store';
import { C } from '../lib/theme';

const mmss = (t: number) => {
  t = Math.max(0, Math.round(t));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
};

export default function CalmPlay() {
  useKeepAwake();
  const q = useLocalSearchParams<{ k: string; b?: string }>();
  const { s, pro, accent, logCalm, rateCalm } = useStore();
  const c = CALM.find((x) => x.k === q.k) ?? CALM[0];
  const before = Number(q.b || 0);
  const clip = c.t === 'm' ? clipFor(c.k, s.voice) : null;
  const player = useAudioPlayer(clip);
  const st = useAudioPlayerStatus(player);
  const total = (pro ? s.calmMin : 1) * 60;
  const [el, setEl] = useState(-3); // seconds, counting in from 3
  const [paused, setPaused] = useState(false);
  const [done, setDone] = useState<null | { min: number }>(null);
  const [after, setAfter] = useState(0);
  // The breathing circles run on the phone's animation thread (Reanimated), so the once-a-second
  // timer never interrupts them: they grow and shrink in one smooth, continuous motion (Casey, 23 Dec).
  const scale = useSharedValue(0.55);
  const circle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const finished = useRef(false);

  // Steps: the breathing pattern repeats; meditation lines are spread over the chosen length (or the clip).
  const steps = useMemo(() => {
    if (c.t === 'b') return c.p!;
    const len = clip ? st.duration || 1 : total;
    const sum = c.s!.reduce((a, x) => a + x[1], 0);
    return c.s!.map(([t, w]) => [t, Math.max(5, (w * len) / sum), 1] as [string, number, number]);
  }, [c, clip, st.duration, total]);

  const finish = (secs: number) => {
    if (finished.current) return;
    finished.current = true;
    const min = Math.max(1, Math.round(secs / 60));
    logCalm({ k: c.k, min, b: before, a: 0 });
    success();
    setDone({ min });
  };

  // Timed exercises tick once a second.
  useEffect(() => {
    if (clip || done) return;
    const id = setInterval(() => !paused && setEl((e) => e + 1), 1000);
    return () => clearInterval(id);
  }, [clip, paused, done]);
  useEffect(() => {
    if (!clip && el >= total) finish(total);
  }, [el]); // eslint-disable-line react-hooks/exhaustive-deps

  // Recorded meditations play the clip and end with it.
  useEffect(() => {
    if (clip) player.play();
    return () => {
      try {
        player.pause();
      } catch {
        // player already released
      }
    };
  }, [clip]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (clip && st.didJustFinish) finish(st.duration);
  }, [st.didJustFinish]); // eslint-disable-line react-hooks/exhaustive-deps

  // Which step are we on?
  const now = clip ? st.currentTime : el;
  let idx = -1;
  if (now >= 0) {
    if (c.t === 'b') {
      const cyc = steps.reduce((a, x) => a + x[1], 0);
      let t = now % cyc;
      idx = 0;
      while (t >= steps[idx][1]) t -= steps[idx++][1];
    } else {
      let acc = 0;
      idx = 0;
      for (let i = 0; i < steps.length; i++) {
        if (now >= acc) idx = i;
        acc += steps[i][1];
      }
    }
  }
  const step = idx >= 0 ? steps[idx] : null;
  const key = `${idx}-${c.t === 'b' ? Math.floor(Math.max(0, now) / steps.reduce((a, x) => a + x[1], 0)) : 0}`;
  useEffect(() => {
    if (!step || c.t !== 'b' || paused) return;
    scale.value = withTiming(step[2], { duration: step[1] * 1000, easing: Easing.inOut(Easing.sin) });
  }, [key, paused]); // eslint-disable-line react-hooks/exhaustive-deps

  // Meditations: the circle breathes slowly on its own.
  useEffect(() => {
    if (c.t !== 'm') return;
    const ease = Easing.inOut(Easing.sin);
    scale.value = withRepeat(withSequence(withTiming(0.95, { duration: 5000, easing: ease }), withTiming(0.72, { duration: 5000, easing: ease })), -1);
    return () => cancelAnimation(scale);
  }, [c.t, scale]);
  // Pausing holds the circle where it is.
  useEffect(() => {
    if (paused) cancelAnimation(scale);
  }, [paused, scale]);

  const togglePause = () => {
    if (clip) (st.playing ? player.pause() : player.play());
    else setPaused((p) => !p);
  };
  const left = clip ? (st.duration || 0) - st.currentTime : total - Math.max(0, el);
  const isPaused = clip ? !st.playing && st.isLoaded : paused;
  const breathe = s.rits.find((r) => r.k === 'breathe');

  if (done)
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: C.bg, padding: 24, justifyContent: 'center', gap: 12 }}>
        <View style={{ alignItems: 'center', gap: 6 }}>
          <Bob size={100}>
            <Art xml={butterflyOpenSvg(focus(s.fam).wing)} width={110} height={100} />
          </Bob>
          <T weight="heavy" style={{ fontSize: 26 }}>
            Well done
          </T>
          <T style={{ textAlign: 'center' }}>
            You gave yourself {done.min} quiet minute{done.min > 1 ? 's' : ''}. How lovely.
          </T>
          {breathe && <T style={{ color: C.soft, fontSize: 14, textAlign: 'center' }}>Your "{breathe.name}" ritual is ticked off for today ✨</T>}
          <T weight="bold" style={{ marginTop: 12 }}>
            How do you feel now?
          </T>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
            {RELAX.map((n, i) => (
              <Chip
                key={n}
                label={n}
                on={after === i + 1}
                onPress={() => {
                  setAfter(i + 1);
                  rateCalm(i + 1);
                }}
              />
            ))}
          </View>
          {!!after && (
            <T style={{ color: C.soft, fontSize: 14, textAlign: 'center' }}>
              {before ? `From ${RELAX[before - 1].toLowerCase()} to ${RELAX[after - 1].toLowerCase()}. ` : ''}Saved to your calm tracker.
            </T>
          )}
        </View>
        <View style={{ height: 8 }} />
        <Button label="Back to my garden" onPress={() => router.dismissTo('/garden')} />
        <Button kind="soft" label="Another exercise" onPress={() => router.back()} />
      </SafeAreaView>
    );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg, padding: 20 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Chip label="‹ End" onPress={() => router.back()} />
        <T weight="bold" style={{ color: C.soft }}>
          {now >= 0 ? mmss(left) : ''}
        </T>
      </View>
      <T weight="heavy" style={{ fontSize: 26, textAlign: 'center', marginTop: 14 }}>
        {c.n}
      </T>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ width: 260, height: 260, alignItems: 'center', justifyContent: 'center' }}>
          <RA.View style={[{ position: 'absolute', width: 260, height: 260, borderRadius: 130, backgroundColor: accent.accs }, circle]} />
          <RA.View style={[{ position: 'absolute', width: 190, height: 190, borderRadius: 95, backgroundColor: accent.acc, opacity: 0.18 }, circle]} />
          <View style={{ zIndex: 2, elevation: 2 }}>
            <Art xml={butterflyOpenSvg(focus(s.fam).wing)} width={110} height={100} />
          </View>
        </View>
        <T weight="bold" style={{ fontSize: 22, textAlign: 'center', marginTop: 26, minHeight: 64, lineHeight: 30, paddingHorizontal: 10 }}>
          {clip ? (step ? step[0] : 'Listen…') : el < 0 ? `Starting in ${-el}…` : step?.[0]}
        </T>
      </View>
      <Button kind="soft" label={isPaused ? 'Resume' : 'Pause'} onPress={togglePause} />
    </SafeAreaView>
  );
}
