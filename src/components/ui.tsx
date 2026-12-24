import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, TextProps, useWindowDimensions, View, ViewProps } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { useStore } from '../lib/store';
import { C, F, INK, R } from '../lib/theme';

// Inside a pale card (memory bloom, seed card, celebration…) text stays dark even in the dark look.
const InkCtx = React.createContext<string | null>(null);
export function PaleInk({ children }: { children: React.ReactNode }) {
  return <InkCtx.Provider value={INK}>{children}</InkCtx.Provider>;
}

// Inside a fixed-size picture card (recap slides…) very large phone text is capped so it still fits.
const CapCtx = React.createContext<number | undefined>(undefined);
export function FontCap({ max, children }: { max: number; children: React.ReactNode }) {
  return <CapCtx.Provider value={max}>{children}</CapCtx.Provider>;
}

// Casey: words must never break in the middle. If a word doesn't fit on its line (big phone text,
// long words like "December"), the text shrinks a step at a time until every word fits whole.
const W = /[\p{L}\p{N}'’]/u;
function splitsWord(lines: { text: string }[]) {
  for (let i = 0; i < lines.length - 1; i++) {
    const a = lines[i].text, b = lines[i + 1].text;
    if (a && b && W.test(a[a.length - 1]) && W.test(b[0])) return true;
  }
  return false;
}

export function T({ style, weight = 'regular', onTextLayout, ...p }: TextProps & { weight?: keyof typeof F }) {
  const ink = React.useContext(InkCtx);
  const cap = React.useContext(CapCtx);
  const [k, setK] = React.useState(1);
  const { width } = useWindowDimensions();
  const txt = typeof p.children === 'string' || typeof p.children === 'number' ? String(p.children) : Array.isArray(p.children) ? p.children.filter((c) => typeof c === 'string' || typeof c === 'number').join('') : '';
  useEffect(() => setK(1), [txt, width]);
  const flat = StyleSheet.flatten([{ fontSize: 16 }, style]) as { fontSize: number; lineHeight?: number };
  const fit = k < 1 ? { fontSize: flat.fontSize * k, ...(flat.lineHeight ? { lineHeight: flat.lineHeight * k } : null) } : null;
  return (
    <Text
      maxFontSizeMultiplier={cap}
      {...p}
      onTextLayout={(e) => {
        onTextLayout?.(e);
        if (k > 0.45 && splitsWord(e.nativeEvent.lines)) setK((v) => v * 0.9);
      }}
      style={[{ fontFamily: F[weight], color: ink ?? C.ink, fontSize: 16 }, style, fit]}
    />
  );
}

export function Card({ style, ...p }: ViewProps) {
  return <View {...p} style={[styles.card, { backgroundColor: C.card, borderColor: C.border }, style]} />;
}

export function Button({ label, onPress, kind = 'main', size = 1 }: { label: string; onPress: () => void; kind?: 'main' | 'soft'; size?: number }) {
  const { accent } = useStore();
  const main = kind === 'main';
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.btn,
        { paddingVertical: 15 * size, paddingHorizontal: 22 * size },
        { backgroundColor: main ? accent.acc : accent.accs, transform: [{ scale: pressed ? 0.97 : 1 }] },
      ]}>
      <T weight="bold" style={{ color: main ? '#fff' : accent.acc2, fontSize: 17 * size, textAlign: 'center' }}>
        {label}
      </T>
    </Pressable>
  );
}

// A gentle float, like Flutterbie breathing.
export function Bob({ children, size }: { children: React.ReactNode; size: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: 1800, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(v, { toValue: 0, duration: 1800, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [v]);
  const translateY = v.interpolate({ inputRange: [0, 1], outputRange: [0, -size * 0.04] });
  return <Animated.View style={{ transform: [{ translateY }] }}>{children}</Animated.View>;
}

export function Art({ xml, width, height }: { xml: string; width: number; height: number }) {
  return <SvgXml xml={xml} width={width} height={height} />;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: C.card,
    borderRadius: R.card,
    padding: 18,
    borderWidth: 1,
    borderColor: C.border,
    shadowColor: '#2a3a31',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 1,
  },
  btn: { borderRadius: R.button, paddingVertical: 15, paddingHorizontal: 22, alignItems: 'center' },
});
