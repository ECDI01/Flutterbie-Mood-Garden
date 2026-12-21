import { router } from 'expo-router';
import { useEffect, useMemo } from 'react';
import { View } from 'react-native';
import { dayRecords, factors, moodIndex, moodName } from '../lib/insights';
import { focus, mascotSvg, stageOf } from '../lib/lifecycle';
import { dayKey, useStore } from '../lib/store';
import { C } from '../lib/theme';
import { MoodIcon } from './MoodIcon';
import { Sheet } from './Sheet';
import { Art, Button, T } from './ui';

// "A little pattern spotted": shown after a check-in once there's enough to notice. Gentle, never advice.
export function PatternSheet() {
  const { s, days, pendingSheet, setPendingSheet } = useStore();
  const open = pendingSheet === 'pattern';
  const info = useMemo(() => {
    if (!open) return null;
    const F = factors(s, dayRecords(s));
    if (!F.length) return null;
    const t = dayKey();
    const todays = s.checkIns.filter((c) => c.date === t);
    const m = todays.length ? todays[todays.length - 1].mood : 3;
    const keys = [...todays.flatMap((c) => c.tags), ...s.rits.filter((r) => r.log.includes(t)).map((r) => 'r:' + r.id)];
    const best = F.find((f) => keys.includes(f.k));
    const top = F[0];
    if (m <= 2) return { title: 'Go gently today', pick: top, body: `Looking back over your entries, your mood was often brighter on ${top.ph}. Just something to notice. There's no pressure at all.` };
    if (best && best.diff >= 0.2) return { title: 'A little pattern spotted', pick: best, body: `On ${best.ph}, your mood is usually ${moodName(best.a)}. On other days it's more often ${moodName(best.b)}.` };
    if (top.diff < 0.2) return null;
    return { title: 'Something to notice', pick: top, body: `Your mood tends to be brightest on ${top.ph}.${keys.length ? '' : ' Add what you got up to when you check in, and Flutterbie will spot more of what lifts you.'}` };
  }, [open, s]);
  useEffect(() => {
    if (open && !info) setPendingSheet('');
  }, [open, info, setPendingSheet]);
  if (!info) return null;
  const close = () => setPendingSheet('');
  const fm = focus(s.fam);
  return (
    <Sheet open={open} onClose={close} title="">
      <View style={{ alignItems: 'center', gap: 6 }}>
        <Art xml={mascotSvg(stageOf(fm, days), fm)} width={90} height={80} />
        <T weight="heavy" style={{ fontSize: 22, textAlign: 'center' }}>
          {info.title}
        </T>
        <T style={{ textAlign: 'center', lineHeight: 22 }}>{info.body}</T>
        <View style={{ flexDirection: 'row', gap: 34, marginVertical: 6 }}>
          {(
            [
              ['With', info.pick.a],
              ['Without', info.pick.b],
            ] as const
          ).map(([lab, v]) => (
            <View key={lab} style={{ alignItems: 'center', gap: 2 }}>
              <MoodIcon level={moodIndex(v)} size={54} scale={s.scale} />
              <T weight="bold" style={{ color: C.soft, fontSize: 13 }}>
                {lab}
              </T>
            </View>
          ))}
        </View>
        <T style={{ color: C.soft, fontSize: 12 }}>Patterns from your own entries, not advice.</T>
      </View>
      <Button
        label="See what lifts you"
        onPress={() => {
          close();
          router.push('/insights');
        }}
      />
      <Button kind="soft" label="Back to my garden" onPress={close} />
    </Sheet>
  );
}
