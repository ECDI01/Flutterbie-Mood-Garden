import { View } from 'react-native';
import { ComingSoon } from '../../components/ComingSoon';
import { Screen } from '../../components/Screen';
import { Art, Bob, Card, T } from '../../components/ui';
import { router } from 'expo-router';
import { caterpillarSvg } from '../../lib/art';
import { MOODS } from '../../lib/data';
import { dayKey, useStore } from '../../lib/store';
import { Button } from '../../components/ui';
import { C } from '../../lib/theme';

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
};

export default function Garden() {
  const { s } = useStore();
  const todays = s.checkIns.filter((c) => c.date === dayKey());
  const m = todays.length ? todays[todays.length - 1].mood : null;
  const msg =
    m == null
      ? 'Flutterbie is settling into your garden. How are you today?'
      : m >= 4
        ? 'Sunshine today. Flutterbie is inching from flower to flower.'
        : m === 3
          ? 'A cosy, cloudy day. Flutterbie is sheltering under her leaf.'
          : m === 2
            ? 'Soft rain today. Flutterbie is sipping a raindrop under her leaf.'
            : 'A stormy day. Flutterbie is tucked up safe under her leaf. Storms pass, and the rain helps your garden grow.';
  return (
    <Screen title={greeting()}>
      <Card style={{ alignItems: 'center', paddingVertical: 28, backgroundColor: '#eaf6ff', borderColor: '#d6ecff' }}>
        <Bob size={180}>
          <Art xml={caterpillarSvg()} width={180} height={120} />
        </Bob>
        <View style={{ height: 22, alignSelf: 'stretch', backgroundColor: '#9fd8a6', borderRadius: 11, marginTop: -6 }} />
      </Card>
      <T style={{ color: C.soft, textAlign: 'center' }}>{msg}</T>
      <T style={{ color: C.soft, textAlign: 'center', fontSize: 14 }}>
        Rain bank {'●'.repeat(s.rain)}{'○'.repeat(5 - s.rain)}
        {m != null ? `   ·   Today: ${MOODS[m - 1].n}` : ''}
      </T>
      {todays.length === 0 && <Button label="Check in" onPress={() => router.push('/checkin')} />}
      <ComingSoon what="The gratitude garden, with flowers, weather and seasons," stage={4} />
    </Screen>
  );
}
