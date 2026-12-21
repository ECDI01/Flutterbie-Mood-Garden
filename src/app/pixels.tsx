import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ProLock } from '../components/ProLock';
import { Card, T } from '../components/ui';
import { MOODS } from '../lib/data';
import { dayRecords, moodIndex } from '../lib/insights';
import { brightestStretch, moodWord } from '../lib/recap';
import { dayKey, useStore } from '../lib/store';
import { C } from '../lib/theme';

const MONTHS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
const nice = (d: string) => new Date(d + 'T12:00:00').toLocaleDateString('en-AU', { day: 'numeric', month: 'long' });

export default function Pixels() {
  const { s, pro } = useStore();
  const days = useMemo(() => dayRecords(s), [s]);
  const byDate = useMemo(() => Object.fromEntries(days.map((d) => [d.date, d.m])), [days]);
  const thisYear = new Date().getFullYear();
  const first = days.length ? Number(days[0].date.slice(0, 4)) : thisYear;
  const [year, setYear] = useState(thisYear);
  const stretch = useMemo(() => brightestStretch(s, days, year), [s, days, year]);
  const [picked, setPicked] = useState<string | null>(null);
  const today = dayKey();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 14, paddingBottom: 40 }}>
        <Pressable onPress={() => router.back()} accessibilityRole="button" style={{ alignSelf: 'flex-start', paddingVertical: 6 }}>
          <T weight="semibold" style={{ color: C.soft }}>
            ‹ Insights
          </T>
        </Pressable>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <T weight="heavy" style={{ fontSize: 28 }}>
            {year} in Pixels
          </T>
          {pro && (<View style={{ flexDirection: 'row', gap: 6 }}>
            <YearBtn label="‹" off={year <= first} onPress={() => setYear(year - 1)} hint="Previous year" />
            <YearBtn label="›" off={year >= thisYear} onPress={() => setYear(year + 1)} hint="Next year" />
          </View>)}
        </View>
        <T style={{ color: C.soft, marginTop: -6 }}>Every day of your year, one little square.</T>
        <ProLock title="Year in Pixels" blurb="See every day of your year as a little coloured square, and spot your brightest stretches. Part of Flutterbie Pro.">
          <Card style={{ gap: 2, paddingHorizontal: 12 }}>
            {MONTHS.map((lab, mo) => {
              const dim = new Date(year, mo + 1, 0).getDate();
              return (
                <View key={mo} style={{ flexDirection: 'row', alignItems: 'center', gap: 1.5 }}>
                  <T weight="bold" style={{ width: 14, fontSize: 10, color: C.soft }} allowFontScaling={false}>
                    {lab}
                  </T>
                  {Array.from({ length: 31 }, (_, i) => {
                    const d = i + 1;
                    if (d > dim) return <View key={i} style={{ flex: 1, aspectRatio: 1 }} />;
                    const key = `${year}-${String(mo + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
                    const m = byDate[key];
                    return (
                      <Pressable
                        key={i}
                        onPress={() => setPicked(key)}
                        accessibilityLabel={`${nice(key)}: ${m ? moodWord(m) : 'no check-in'}`}
                        style={{
                          flex: 1,
                          aspectRatio: 1,
                          borderRadius: 2,
                          backgroundColor: m ? MOODS[moodIndex(m)].c : C.chip,
                          borderWidth: key === today || key === picked ? 1.5 : 0,
                          borderColor: C.ink,
                        }}
                      />
                    );
                  })}
                </View>
              );
            })}
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10, marginTop: 12 }}>
              {MOODS.map((m) => (
                <View key={m.n} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <View style={{ width: 12, height: 12, borderRadius: 2.5, backgroundColor: m.c }} />
                  <T weight="bold" style={{ fontSize: 12 }}>
                    {m.n}
                  </T>
                </View>
              ))}
            </View>
            {picked && (
              <T style={{ textAlign: 'center', marginTop: 8, color: C.soft }}>
                {nice(picked)}: {byDate[picked] ? `a ${moodWord(byDate[picked]).toLowerCase()} day` : 'no check-in'}
              </T>
            )}
          </Card>
          <Card style={{ gap: 4 }}>
            <T weight="bold">Your brightest stretch</T>
            <T style={{ color: C.soft, fontSize: 14, lineHeight: 20 }}>
              {stretch
                ? `${nice(stretch.from)} to ${nice(stretch.to)} was full of ${moodWord(stretch.m).toLowerCase()} days.${stretch.tag ? ` ${stretch.tag} showed up a lot back then.` : ''}`
                : 'Keep checking in and your brightest two weeks of the year will show up here.'}
            </T>
          </Card>
        </ProLock>
      </ScrollView>
    </SafeAreaView>
  );
}

function YearBtn({ label, off, onPress, hint }: { label: string; off: boolean; onPress: () => void; hint: string }) {
  return (
    <Pressable
      disabled={off}
      onPress={onPress}
      accessibilityLabel={hint}
      style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: C.chip, alignItems: 'center', justifyContent: 'center', opacity: off ? 0.35 : 1 }}
    >
      <T weight="bold" style={{ fontSize: 18 }}>
        {label}
      </T>
    </Pressable>
  );
}
