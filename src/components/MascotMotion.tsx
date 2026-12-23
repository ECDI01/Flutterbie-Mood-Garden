import { useEffect } from 'react';
import { View } from 'react-native';
import RA, { Easing, interpolate, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { butterflyBackWingSvg } from '../lib/art';
import { Stage } from '../lib/data';
import { mascotSvg, Member } from '../lib/lifecycle';
import { Art } from './ui';

// Flutterbie pictures that move the way they do in the garden (Casey, 23 Dec):
// caterpillars inch back and forth, a chrysalis wiggles for 1s every 5s, a resting butterfly
// slowly tilts its back wing every 6s, and a flown butterfly flutters and bobs.
export function MascotMotion({ stage, m, width, height, flying }: { stage: Stage; m: Member; width: number; height: number; flying?: boolean }) {
  const fly = flying ?? stage === 'flown';
  const p = useSharedValue(0);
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
      const inch = 1 - 0.06 * Math.abs(Math.sin(p.value * Math.PI * 8));
      return { transform: [{ translateX: x }, { scaleX: (out ? 1 : -1) * inch }] };
    }
    if (stage === 'chrysalis') return { transformOrigin: 'top', transform: [{ rotate: `${p.value * 7}deg` }] };
    if (fly) {
      const t = p.value * Math.PI * 2;
      return { transform: [{ translateY: Math.sin(t) * height * 0.05 }, { scaleX: 0.8 + 0.2 * Math.abs(Math.cos(t * 4)) }] };
    }
    return {};
  });
  const backWing = useAnimatedStyle(() => ({ transformOrigin: '50% 62%', transform: [{ rotate: `${-28 * p.value}deg` }] }));

  if (stage === 'caterpillar' || stage === 'chrysalis' || fly)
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
