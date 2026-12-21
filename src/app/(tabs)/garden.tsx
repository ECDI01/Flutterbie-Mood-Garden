import { View } from 'react-native';
import { ComingSoon } from '../../components/ComingSoon';
import { Screen } from '../../components/Screen';
import { Art, Bob, Card, T } from '../../components/ui';
import { caterpillarSvg } from '../../lib/art';
import { C } from '../../lib/theme';

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
};

export default function Garden() {
  return (
    <Screen title={greeting()}>
      <Card style={{ alignItems: 'center', paddingVertical: 28, backgroundColor: '#eaf6ff', borderColor: '#d6ecff' }}>
        <Bob size={180}>
          <Art xml={caterpillarSvg()} width={180} height={120} />
        </Bob>
        <View style={{ height: 22, alignSelf: 'stretch', backgroundColor: '#9fd8a6', borderRadius: 11, marginTop: -6 }} />
      </Card>
      <T style={{ color: C.soft, textAlign: 'center' }}>Flutterbie is settling into your garden.</T>
      <ComingSoon what="The gratitude garden, with flowers, weather and seasons," stage={4} />
    </Screen>
  );
}
