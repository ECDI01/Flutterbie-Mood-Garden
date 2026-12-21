import { useState } from 'react';
import { View } from 'react-native';
import { Chip } from '../../components/Chip';
import { ColourPicker } from '../../components/ColourPicker';
import { List } from '../../components/ListRow';
import { NameSheet } from '../../components/NameSheet';
import { Screen } from '../../components/Screen';
import { Art, Bob, Button, Card, T } from '../../components/ui';
import { LIFE, Stage } from '../../lib/data';
import { ageOf, focus, mascotSvg, nameOf, STAGE_N, stageOf } from '../../lib/lifecycle';
import { useStore } from '../../lib/store';
import { C } from '../../lib/theme';
import { ProTag } from '../../components/ProTag';

const STAGES: [Stage, string, string][] = [
  ['caterpillar', 'Tiny caterpillar', 'Where every life cycle begins.'],
  ['chrysalis', 'Cosy chrysalis', 'Wrapped up snug after 10 days of check-ins.'],
  ['butterfly', 'Butterfly', 'Emerges after 20 days of check-ins. A big moment!'],
  ['flown', 'Takes flight', 'After 30 days of check-ins, off to roam the garden. A new caterpillar arrives the next check-in day.'],
];
const NEXT: Record<Stage, string> = {
  caterpillar: 'chrysalis at day 10',
  chrysalis: 'emerging at day 20',
  butterfly: 'taking flight at day 30',
  flown: 'a new friend arrives next check-in',
};

export default function Flutterbie() {
  const { s, pro, days, accent, setCelebrate } = useStore();
  const [rename, setRename] = useState<number | null>(null);
  const m = focus(s.fam);
  const st = stageOf(m, days);
  const age = Math.max(0, ageOf(m, days));
  const N = nameOf(m);
  const pct = Math.min(100, (age / LIFE.flight) * 100);

  return (
    <Screen title={N}>
      <Card style={{ alignItems: 'center', gap: 6 }}>
        <Bob size={170}>
          <Art xml={mascotSvg(st, m)} width={170} height={st === 'caterpillar' ? 113 : 150} />
        </Bob>
        <T weight="bold" style={{ fontSize: 19 }}>
          {STAGE_N[st]}
        </T>
        <T style={{ color: C.soft, fontSize: 14, textAlign: 'center' }}>
          Day {age} of {N}'s journey · {NEXT[st]}
        </T>
        <View style={{ alignSelf: 'stretch', height: 10, borderRadius: 5, backgroundColor: C.chip, overflow: 'hidden', marginTop: 4 }}>
          <View style={{ width: `${pct}%`, height: '100%', backgroundColor: accent.acc }} />
        </View>
        <T style={{ color: C.soft, fontSize: 13, textAlign: 'center' }}>
          Only days you check in count. Missed days never undo progress. Your butterflies just wait for you.
        </T>
      </Card>

      <T weight="heavy" style={{ fontSize: 20 }}>
        The life cycle
      </T>
      <List>
        {STAGES.map(([k, n, d], idx) => (
          <View key={k} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderBottomWidth: idx < 3 ? 1 : 0, borderBottomColor: C.border }}>
            <Art xml={mascotSvg(k, m, { flying: k === 'flown' })} width={56} height={48} />
            <View style={{ flex: 1 }}>
              <T weight="semibold">{n}</T>
              <T style={{ color: C.soft, fontSize: 13 }}>{d}</T>
            </View>
            {k === st && <Chip label="Now" on onPress={() => {}} />}
          </View>
        ))}
      </List>

      <T weight="heavy" style={{ fontSize: 20 }}>
        Your garden's butterflies
      </T>
      <List>
        {s.fam.map((f, i) => {
          const fs = stageOf(f, days);
          return (
            <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderBottomWidth: i < s.fam.length - 1 ? 1 : 0, borderBottomColor: C.border }}>
              <Art xml={mascotSvg(fs, f)} width={56} height={48} />
              <View style={{ flex: 1 }}>
                <T weight="semibold">{nameOf(f)}</T>
                <T style={{ color: C.soft, fontSize: 13 }}>
                  {STAGE_N[fs]}
                  {i === 0 ? ' · your first friend' : ''}
                </T>
              </View>
              {i > 0 && <Chip label="Rename" onPress={() => setRename(i)} />}
            </View>
          );
        })}
      </List>
      <T style={{ color: C.soft, fontSize: 13 }}>Your first butterfly is always Flutterbie. You get to name every one after her.</T>

      <T weight="heavy" style={{ fontSize: 20 }}>
        Colours for {N}
      </T>
      {!pro && <ProTag />}
      <ColourPicker i={s.fam.length - 1} />

      {(st === 'butterfly' || st === 'flown') && <Button kind="soft" label="Replay the emergence" onPress={() => setCelebrate('butterfly')} />}
      <NameSheet i={rename} onClose={() => setRename(null)} />
    </Screen>
  );
}
