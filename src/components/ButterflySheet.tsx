import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { WINGS } from '../lib/data';
import { ageOf, focus, mascotSvg, nameOf, STAGE_N, stageOf } from '../lib/lifecycle';
import { useStore } from '../lib/store';
import { C } from '../lib/theme';
import { NameSheet } from './NameSheet';
import { Sheet } from './Sheet';
import { Art, Button, T } from './ui';

// Tap a butterfly (or the current caterpillar/chrysalis) in the garden.
export function ButterflySheet({ i, onClose }: { i: number | null; onClose: () => void }) {
  const { s, days, accent } = useStore();
  const [rename, setRename] = useState<number | null>(null);
  const m = i != null ? s.fam[i] : null;
  if (!m || i == null)
    return <NameSheet i={rename} onClose={() => setRename(null)} />;
  const st = stageOf(m, days);
  const N = nameOf(m);
  const pr = i === 0 ? 'her' : 'their';
  const txt = {
    caterpillar: `${N} is a little caterpillar, munching away and growing with every check-in.`,
    chrysalis: `${N} is tucked up snug in ${pr} chrysalis, getting ready for wings.`,
    butterfly: `${N} is resting on a stem while ${pr} wings grow strong. Flying comes at 30 days of check-ins.`,
    flown: `${N} has taken flight and roams your garden now, visiting your flowers. ${i === 0 ? 'She' : 'They'}'ll always be part of your garden.`,
  }[st];
  return (
    <>
      <Sheet open onClose={onClose} title="">
        <View style={{ alignItems: 'center', gap: 6 }}>
          <Art xml={mascotSvg(st, m)} width={130} height={110} />
          <T weight="heavy" style={{ fontSize: 22 }}>
            {N}
          </T>
          <View style={{ backgroundColor: accent.acc, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 4 }}>
            <T weight="bold" style={{ color: '#fff', fontSize: 13 }}>
              {STAGE_N[st]}
            </T>
          </View>
          <T style={{ textAlign: 'center', lineHeight: 22 }}>{txt}</T>
          <T style={{ color: C.soft, fontSize: 14, textAlign: 'center' }}>
            {i === 0 ? 'Your very first butterfly' : `Butterfly number ${i + 1} in your garden`} · {WINGS[m.wing]?.n || 'Petal'} wings
            {st === 'flown' ? '' : ` · day ${Math.max(0, ageOf(m, days))} of ${pr} journey`}
          </T>
        </View>
        {i > 0 && (
          <Button
            label={`Rename ${N}`}
            onPress={() => {
              onClose();
              setTimeout(() => setRename(i), 300);
            }}
          />
        )}
        <Button
          kind="soft"
          label="See the life cycle"
          onPress={() => {
            onClose();
            router.push('/flutterbie');
          }}
        />
      </Sheet>
      <NameSheet i={rename} onClose={() => setRename(null)} />
    </>
  );
}
