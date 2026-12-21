import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Modal, useWindowDimensions, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { focus, mascotSvg, nameOf } from '../lib/lifecycle';
import { useStore } from '../lib/store';
import { C } from '../lib/theme';
import { NameSheet } from './NameSheet';
import { Art, Button, T, PaleInk } from './ui';

const PETALS = ['#f6a8c0', '#ffe08a', '#a8d8f0', '#9fdcb4'];

function Petal({ i, w, h }: { i: number; w: number; h: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.timing(v, { toValue: 1, duration: 4000 + (i % 4) * 1000, delay: (i * 370) % 3000, easing: Easing.linear, useNativeDriver: true }));
    loop.start();
    return () => loop.stop();
  }, [v, i]);
  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: ((i * 37) % 100) * (w / 100),
        top: -20,
        width: 10,
        height: 14,
        borderRadius: 7,
        backgroundColor: PETALS[i % 4],
        transform: [
          { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, h + 40] }) },
          { translateX: v.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 18, 0] }) },
          { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '300deg'] }) },
        ],
      }}
    />
  );
}

// Big, joyful moments in Flutterbie's life cycle. Plain white background (Casey).
export function Celebration() {
  const { s, pro, days, celebrate, setCelebrate } = useStore();
  const { width, height } = useWindowDimensions();
  const [naming, setNaming] = useState<number | null>(null);
  const pop = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!celebrate) return;
    pop.setValue(0);
    Animated.spring(pop, { toValue: 1, friction: 4, useNativeDriver: true }).start();
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  }, [celebrate, pop]);

  const m = focus(s.fam);
  const first = s.fam.length === 1;
  const N = nameOf(m);
  const her = first ? 'her' : 'their';
  const t: Record<string, [string, string]> = {
    chrysalis: ['A cosy chrysalis', `${N} is wrapped up snug. Keep checking in and something wonderful will happen.`],
    butterfly: [`${N} has emerged!`, `After all those days of care, ${N} has spread ${her} wings. Your garden has a butterfly now.`],
    flown: [`${N} has taken flight!`, `After 30 days of check-ins, ${N} is ready to roam. ${first ? "She'll" : "They'll"} flutter around your garden from now on. Check in tomorrow for a little surprise.`],
    newgen: [
      'Someone new has arrived!',
      `A tiny new caterpillar has hatched. They'll grow with your entries now, while ${s.fam[0].name}${s.fam.length > 2 ? ' and friends' : ''} keep${s.fam.length > 2 ? '' : 's'} flying about.${pro ? '' : ' With Pro, every new caterpillar gets its very own colours.'}`,
    ],
  };
  const [title, body] = celebrate ? t[celebrate] : ['', ''];
  const st = celebrate === 'newgen' ? 'caterpillar' : celebrate === 'chrysalis' ? 'chrysalis' : 'butterfly';

  return (
    <>
      <Modal visible={!!celebrate} animationType="fade" statusBarTranslucent onRequestClose={() => setCelebrate('')}><PaleInk>
        <View style={{ flex: 1, backgroundColor: '#ffffff', alignItems: 'center', justifyContent: 'center', padding: 28, gap: 12 }}>
          {Array.from({ length: 26 }, (_, i) => (
            <Petal key={i} i={i} w={width} h={height} />
          ))}
          <Animated.View style={{ transform: [{ scale: pop }] }}>
            <Art xml={mascotSvg(st, m, { flying: celebrate === 'flown' })} width={170} height={celebrate === 'newgen' ? 113 : 170} />
          </Animated.View>
          <T weight="heavy" style={{ fontSize: 26, textAlign: 'center' }}>
            {title}
          </T>
          <T style={{ textAlign: 'center', color: C.soft, maxWidth: 300, lineHeight: 22 }}>{body}</T>
          <View style={{ width: 260, marginTop: 10 }}>
            <Button
              label={celebrate === 'newgen' ? 'Choose a name' : 'Wonderful'}
              onPress={() => {
                const k = celebrate;
                setCelebrate('');
                if (k === 'newgen') setTimeout(() => setNaming(s.fam.length - 1), 350);
              }}
            />
          </View>
        </View>
      </PaleInk></Modal>
      <NameSheet i={naming} onClose={() => setNaming(null)} />
    </>
  );
}
