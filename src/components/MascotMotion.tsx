import { useEffect } from 'react';
import { View } from 'react-native';
import RA, { Easing, interpolate, SharedValue, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { butterflyBackWingSvg, caterpillarPartsSvg } from '../lib/art';
import { Stage } from '../lib/data';
import { mascotSvg, Member } from '../lib/lifecycle';
import { Art } from './ui';

// Flutterbie pictures that move the way they do in the garden (Casey, 23 Dec):
// caterpillars inch back and forth, a chrysalis wiggles for 1s every 5s, a resting butterfly
// slowly tilts its back wing every 6s, and a flown butterfly flutters and bobs.
export function MascotMotion({ stage, m, width, height, flying }: { stage: Stage; m: Member; width: number; height: number; flying?: boolean }) {
  const fly = flying ?? stage === 'flown';
  const p = useSharedValue(0);
  // The arching crawl from the garden: a 1.4s wave along the body (Casey, 23 Dec).
  const arch = useSharedValue(0);
  useEffect(() => {
    if (stage === 'caterpillar') arch.value = withRepeat(withTiming(1, { duration: 1400, easing: Easing.linear }), -1);
  }, [stage, arch]);
  useEffect(() => {
    if (stage === 'caterpillar') p.value = withRepeat(withTiming(2, { duration: 9000, easing: Easing.linear }), -1);
    else if (stage === 'chrysalis')
      p.value = withRepeat(
        withSequence(
          withDelay(4000, withTiming(1, { duration: 250, easing: Easing.inOut(Easing.sin) })),
          withTiming(-1, { duration: 250, easing: Easing.inOut(Easing.sin) }),
          withTiming(0.6, { duration: 250, easing: Easing.inOut(Easing.sin) }),
          withTiming(0, { duration: 250, easing: Easing.inOut(Easing.sin) }),
        ),
        -1,
      );
    else if (!fly)
      // Back wing: tilts over 1.6s, rests 0.8s, eases back over 1.6s, then 2s still = every 6s.
      p.value = withRepeat(
        withSequence(withTiming(1, { duration: 1600, easing: Easing.inOut(Easing.sin) }), withDelay(800, withTiming(0, { duration: 1600, easing: Easing.inOut(Easing.sin) })), withDelay(2000, withTiming(0, { duration: 0 }))),
        -1,
      );
    else p.value = withRepeat(withTiming(1, { duration: 2400, easing: Easing.linear }), -1);
  }, [stage, fly, p]);

  const style = useAnimatedStyle(() => {
    if (stage === 'caterpillar') {
      const d = width * 0.12;
      const out = p.value < 1;
      const x = out ? interpolate(p.value, [0, 1], [-d, d]) : interpolate(p.value, [1, 2], [d, -d]);
      return { transform: [{ translateX: x }, { scaleX: out ? 1 : -1 }] };
    }
    if (stage === 'chrysalis') return { transformOrigin: 'top', transform: [{ rotate: `${p.value * 7}deg` }] };
    if (fly) {
      const t = p.value * Math.PI * 2;
      return { transform: [{ translateY: Math.sin(t) * height * 0.05 }, { scaleX: 0.8 + 0.2 * Math.abs(Math.cos(t * 4)) }] };
    }
    return {};
  });
  const backWing = useAnimatedStyle(() => ({ transformOrigin: '50% 62%', transform: [{ rotate: `${-28 * p.value}deg` }] }));

  if (stage === 'caterpillar') {
    const parts = caterpillarPartsSvg(m.g);
    return (
      <RA.View style={[{ width, height }, style]}>
        {parts.segs.map((xml, i) => (
          <CatPart key={i} xml={xml} i={i} t={arch} width={width} height={height} />
        ))}
        <CatPart xml={parts.head} i={-1} t={arch} width={width} height={height} />
      </RA.View>
    );
  }
  if (stage === 'chrysalis' || fly)
    return (
      <RA.View style={style}>
        <Art xml={mascotSvg(stage, m, { flying: fly })} width={width} height={height} />
      </RA.View>
    );
  return (
    <View style={{ width, height }}>
      <RA.View style={[{ position: 'absolute', width, height }, backWing]}>
        <Art xml={butterflyBackWingSvg(m.wing)} width={width} height={height} />
      </RA.View>
      <View style={{ position: 'absolute' }}>
        <Art xml={mascotSvg(stage, m, { flying: false })} width={width} height={height} />
      </View>
    </View>
  );
}

// Each segment lifts and shifts forward in turn (the garden's "arch" keyframes); the head nudges ahead.
const SEG = [
  [9, -2],
  [7, -12],
  [4, -12],
  [1, -3],
];
function CatPart({ xml, i, t, width, height }: { xml: string; i: number; t: SharedValue<number>; width: number; height: number }) {
  const st = useAnimatedStyle(() => {
    const k = width / 120;
    const ease = (v: number) => 0.5 - 0.5 * Math.cos(Math.PI * v);
    if (i < 0) {
      const v = t.value;
      const f = v < 0.4 ? 0 : v < 0.75 ? ease((v - 0.4) / 0.35) : ease(1 - (v - 0.75) / 0.25);
      return { transform: [{ translateX: 4 * k * f }, { translateY: -1 * k * f }] };
    }
    const local = (t.value - (i * 0.06) / 1.4 + 1) % 1;
    const f = local < 0.45 ? ease(local / 0.45) : ease(1 - (local - 0.45) / 0.55);
    return { transform: [{ translateX: SEG[i][0] * k * f }, { translateY: SEG[i][1] * k * f }] };
  });
  return (
    <RA.View style={[{ position: 'absolute', width, height }, st]}>
      <Art xml={xml} width={width} height={height} />
    </RA.View>
  );
}
