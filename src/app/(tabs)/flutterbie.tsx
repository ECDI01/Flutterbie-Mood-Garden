import { View } from 'react-native';
import { Screen } from '../../components/Screen';
import { Art, Bob, Card, T } from '../../components/ui';
import { butterflySideSvg, caterpillarSvg, chrysalisSvg } from '../../lib/art';
import { LIFE, stageFor } from '../../lib/data';
import { useStore } from '../../lib/store';
import { C } from '../../lib/theme';

const STAGES = [
  { k: 'caterpillar', n: 'Tiny caterpillar', at: 0, xml: () => caterpillarSvg(), w: 90, h: 60 },
  { k: 'chrysalis', n: 'Cosy chrysalis', at: LIFE.chrysalis, xml: () => chrysalisSvg(), w: 50, h: 60 },
  { k: 'butterfly', n: 'Butterfly', at: LIFE.butterfly, xml: () => butterflySideSvg(), w: 60, h: 60 },
];

export default function Flutterbie() {
  const { s } = useStore();
  const days = s.checkInDays.length;
  const stage = stageFor(days);
  return (
    <Screen title="Flutterbie">
      <Card style={{ alignItems: 'center', gap: 8 }}>
        <Bob size={170}>
          <Art xml={stage === 'chrysalis' ? chrysalisSvg() : stage === 'caterpillar' ? caterpillarSvg() : butterflySideSvg()} width={170} height={113} />
        </Bob>
        <T weight="bold" style={{ fontSize: 20 }}>
          Day {days} of her journey
        </T>
        <T style={{ color: C.soft, textAlign: 'center' }}>
          Each day you check in helps Flutterbie grow. Days off never undo anything.
        </T>
      </Card>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        {STAGES.map((st) => (
          <Card key={st.k} style={{ flex: 1, alignItems: 'center', padding: 12, gap: 4, opacity: st.k === stage ? 1 : 0.85 }}>
            <Art xml={st.xml()} width={st.w} height={st.h} />
            <T weight="semibold" style={{ fontSize: 13, textAlign: 'center' }}>
              {st.n}
            </T>
            <T style={{ fontSize: 12, color: C.soft }}>{st.at === 0 ? 'Day 1' : `Day ${st.at}`}</T>
          </Card>
        ))}
      </View>
    </Screen>
  );
}
