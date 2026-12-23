import { useEffect } from 'react';
import { View } from 'react-native';
import RA, { Easing, interpolate, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { Stage } from '../lib/data';
import { mascotSvg, Member } from '../lib/lifecycle';
import { Art } from './ui';

// Flutterbie pictures that move the way they do in the garden (Casey, 23 Dec):
// caterpillars inch back and forth, a chrysalis wiggles for 1s every 5s, a resting butterfly
// opens its wings for 1s every 6s, and a flown butterfly flutters and bobs.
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
    else if (!fly) p.value = withRepeat(withSequence(withDelay(5000, withTiming(1, { duration: 140 })), withDelay(720, withTiming(0, { duration: 140 }))), -1);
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
  const openStyle = useAnimatedStyle(() => ({ opacity: !fly && stage !== 'caterpillar' && stage !== 'chrysalis' ? p.value : 0 }));
  const sideStyle = useAnimatedStyle(() => ({ opacity: !fly && stage !== 'caterpillar' && stage !== 'chrysalis' ? 1 - p.value : 1 }));

  if (stage === 'caterpillar' || stage === 'chrysalis' || fly)
    return (
      <RA.View style={style}>
        <Art xml={mascotSvg(stage, m, { flying: fly })} width={width} height={height} />
      </RA.View>
    );
  return (
    <View style={{ width, height }}>
      <RA.View style={[{ position: 'absolute' }, sideStyle]}>
        <Art xml={mascotSvg(stage, m, { flying: false })} width={width} height={height} />
      </RA.View>
      <RA.View style={[{ position: 'absolute' }, openStyle]}>
        <Art xml={mascotSvg(stage, m, { flying: true })} width={width} height={height} />
      </RA.View>
    </View>
  );
}
