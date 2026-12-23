import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { MoodIcon } from '../../components/MoodIcon';
import { ProLock } from '../../components/ProLock';
import { Screen } from '../../components/Screen';
import { Card, T, PaleInk } from '../../components/ui';
import { MOODS } from '../../lib/data';
import { checkedInLast7, dayRecords, factors, gratitudeEffect, lowAfterPoorSleep, moodIndex, moodName } from '../../lib/insights';
import { dayKey, useStore } from '../../lib/store';
import { C } from '../../lib/theme';
import { goPro } from '../../lib/goPro';

function MoodCalendar({ byDate }: { byDate: Record<string, number> }) {
  const now = new Date();
  const first = new Date(now.getFullYear(), now.getMonth(), 1);
  const dim = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const off = (first.getDay() + 6) % 7;
  const cells = [...Array(off).fill(null), ...Array.from({ length: dim }, (_, i) => i + 1)];
  return (
    <Card style={{ gap: 10 }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 10, justifyContent: 'space-between', alignItems: 'baseline' }}>
        <T weight="bold">{now.toLocaleDateString('en-AU', { month: 'long', year: 'numeric' })}</T>
        <T style={{ color: C.soft, fontSize: 13 }}>Mood calendar</T>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
          <View key={'h' + i} style={{ width: '14.28%', alignItems: 'center', paddingBottom: 4 }}>
            <T style={{ color: C.soft, fontSize: 12 }}>{d}</T>
          </View>
        ))}
        {cells.map((d, i) => {
          const key = d ? dayKey(new Date(now.getFullYear(), now.getMonth(), d)) : '';
          const m = d ? byDate[key] : undefined;
          return (
            <View key={i} style={{ width: '14.28%', aspectRatio: 1, padding: 2 }}>
              {d && (
                <View style={{ flex: 1, borderRadius: 7, backgroundColor: m ? MOODS[moodIndex(m)].c : C.chip, alignItems: 'center', justifyContent: 'center' }}>
                  <T weight="semibold" style={{ fontSize: 12, color: m ? '#2a3a31' : C.soft }}>
                    {d}
                  </T>
                </View>
              )}
            </View>
          );
        })}
      </View>
    </Card>
  );
}

function Trend({ byDate }: { byDate: Record<string, number> }) {
  const [span, setSpan] = useState<7 | 30 | 365>(7);
  const t = new Date();
  // For a year, show monthly averages; otherwise one bar per day.
  let bars: { lab: string; v: number | null }[];
  if (span === 365) {
    bars = Array.from({ length: 12 }, (_, k) => {
      const d = new Date(t.getFullYear(), t.getMonth() - 11 + k, 1);
      const vals = Object.entries(byDate).filter(([date]) => date.startsWith(dayKey(d).slice(0, 7))).map(([, v]) => v);
      return { lab: d.toLocaleDateString('en-AU', { month: 'narrow' }), v: vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null };
    });
  } else {
    bars = Array.from({ length: span }, (_, k) => {
      const d = new Date(t);
      d.setDate(t.getDate() - (span - 1 - k));
      return { lab: span === 7 ? d.toLocaleDateString('en-AU', { weekday: 'narrow' }) : k % 5 === 0 ? String(d.getDate()) : '', v: byDate[dayKey(d)] ?? null };
    });
  }
  return (
    <Card style={{ gap: 10 }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'space-between', alignItems: 'center' }}>
        <T weight="bold" style={{ fontSize: 18 }}>
          Mood over time
        </T>
        <View style={{ flexDirection: 'row', backgroundColor: C.chip, borderRadius: 10, padding: 3 }}>
          {([[7, 'Week'], [30, 'Month'], [365, 'Year']] as const).map(([k, n]) => (
            <Pressable key={k} onPress={() => setSpan(k)} style={{ paddingHorizontal: 9, paddingVertical: 5, borderRadius: 8, backgroundColor: span === k ? C.card : 'transparent' }}>
              <T weight={span === k ? 'bold' : 'medium'} style={{ fontSize: 12 }}>
                {n}
              </T>
            </Pressable>
          ))}
        </View>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: 110, gap: span === 30 ? 2 : 5 }}>
        {bars.map((b, i) => (
          <View key={i} style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end', height: '100%' }}>
            <View style={{ width: '100%', height: b.v ? `${(b.v / 5) * 100}%` : 3, borderRadius: 4, backgroundColor: b.v ? MOODS[moodIndex(b.v)].c : C.chip }} />
          </View>
        ))}
      </View>
      <View style={{ flexDirection: 'row', gap: span === 30 ? 2 : 5 }}>
        {bars.map((b, i) => (
          <T key={i} style={{ flex: 1, textAlign: 'center', fontSize: 10, color: C.soft }} numberOfLines={1}>
            {b.lab}
          </T>
        ))}
      </View>
      <T style={{ color: C.soft, fontSize: 12 }}>Taller, warmer bars are brighter days. {span === 365 ? 'Each bar is a month.' : ''}</T>
    </Card>
  );
}

export default function Insights() {
  const { s, pro, accent } = useStore();
  const days = useMemo(() => dayRecords(s), [s]);
  const byDate = useMemo(() => Object.fromEntries(days.map((d) => [d.date, d.m])), [days]);
  const F = useMemo(() => factors(s, days), [s, days]);
  const ge = gratitudeEffect(days);
  const sleep = lowAfterPoorSleep(days);
  const top = F[0];
  const seven = checkedInLast7(s);

  return (
    <Screen title="Insights">
      <PaleInk><Card style={{ backgroundColor: '#eaf7ee', borderColor: '#d8eedd', gap: 4 }}>
        <T weight="bold" style={{ fontSize: 18 }}>
          You checked in {seven} of the last 7 days
        </T>
        <T style={{ fontSize: 14, color: '#556' }}>Every visit counts. No streaks to break, just a garden that's glad to see you.</T>
      </Card></PaleInk>

      <MoodCalendar byDate={byDate} />

      <Card style={{ gap: 6 }}>
        <T weight="bold" style={{ fontSize: 18 }}>
          Spotted lately
        </T>
        {top && top.diff > 0 ? (
          <T style={{ lineHeight: 22 }}>
            Your mood tends to be brightest on {top.ph}. On those days it's usually <T weight="bold">{moodName(top.a)}</T>, compared with{' '}
            <T weight="bold">{moodName(top.b)}</T> on other days.
          </T>
        ) : (
          <T style={{ lineHeight: 22, color: C.soft }}>
            Patterns appear after a week or two of check-ins with a few tags. Flutterbie is quietly taking notes.
          </T>
        )}
        {!pro && (
          <T style={{ color: C.soft, fontSize: 13, textDecorationLine: 'underline' }} onPress={goPro}>
            Pro shows everything that lifts you.
          </T>
        )}
      </Card>

      <ProLock title="What lifts you" blurb="See how every activity relates to your mood, the gratitude effect, sleep patterns and your mood over time.">
        <Card style={{ gap: 10 }}>
          <T weight="bold" style={{ fontSize: 18 }}>
            What lifts you
          </T>
          <T style={{ color: C.soft, fontSize: 13 }}>Your usual mood on days with each thing, compared with days without.</T>
          {F.length === 0 && <T style={{ color: C.soft }}>Tag a few more check-ins and this fills in.</T>}
          {F.map((f) => {
            const w = f.diff >= 0.3 ? 'Brighter' : f.diff <= -0.3 ? 'A little lower' : 'About the same';
            const pct = Math.max(4, Math.min(100, 50 + f.diff * 45));
            return (
              <View key={f.k} style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
                <MoodIcon level={moodIndex(f.a)} size={28} scale={s.scale} />
                <View style={{ flex: 1, gap: 4 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <T weight="bold" style={{ fontSize: 15 }}>
                      {f.lab}
                    </T>
                    <T weight="bold" style={{ color: accent.acc2, fontSize: 13 }}>
                      {w}
                    </T>
                  </View>
                  <View style={{ height: 8, borderRadius: 4, backgroundColor: C.chip }}>
                    <View style={{ width: `${pct}%`, height: '100%', borderRadius: 4, backgroundColor: accent.acc }} />
                  </View>
                </View>
              </View>
            );
          })}
          {ge != null && (
            <View style={{ marginTop: 6 }}>
              <T weight="bold">The gratitude effect</T>
              <T style={{ color: C.soft, fontSize: 14 }}>
                {ge > 0 ? `On days you log gratitude, your mood is ${ge}% higher.` : ge < 0 ? 'Your gratitude days and other days are fairly similar so far.' : 'Your mood is about the same either way so far.'}
              </T>
            </View>
          )}
          {sleep != null && (
            <View>
              <T weight="bold">Sleep and mood</T>
              <T style={{ color: C.soft, fontSize: 14 }}>{sleep > 0 ? `After a night without good sleep, your next day was low ${sleep}% of the time.` : 'Even after a night without good sleep, your next day has never been low so far. Lovely.'}</T>
            </View>
          )}
        </Card>
        <Trend byDate={byDate} />
      </ProLock>

      <View style={{ flexDirection: 'row', gap: 10 }}>
        {[
          ['Year in Pixels', '/pixels'],
          ['Monthly recap', '/recap'],
        ].map(([n, href]) => (
          <Pressable key={href} onPress={() => (pro ? router.push(href as '/pixels') : goPro())} style={{ flex: 1 }} accessibilityRole="button">
            <Card style={{ gap: 4, minHeight: 76 }}>
              <T weight="bold">{n}</T>
              <T style={{ color: C.soft, fontSize: 13 }}>{pro ? 'Open ›' : '🔒 Pro'}</T>
            </Card>
          </Pressable>
        ))}
      </View>
      <T style={{ color: C.soft, fontSize: 12, textAlign: 'center' }}>
        Patterns are worked out on your phone from your own entries. They're gentle observations, not advice.
      </T>
    </Screen>
  );
}
