import { router } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Art, Bob, Button, Card, T } from '../components/ui';
import { caterpillarSvg } from '../lib/art';
import { useStore } from '../lib/store';
import { C } from '../lib/theme';

export default function Welcome() {
  const { update } = useStore();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={{ padding: 24, flexGrow: 1, justifyContent: 'center', gap: 18 }}>
        <View style={{ alignItems: 'center', marginBottom: 6 }}>
          <Bob size={200}>
            <Art xml={caterpillarSvg()} width={200} height={133} />
          </Bob>
        </View>
        <T weight="heavy" style={{ fontSize: 30, textAlign: 'center' }}>
          Hello, I'm Flutterbie
        </T>
        <T style={{ fontSize: 17, textAlign: 'center', color: C.soft, lineHeight: 24 }}>
          A little caterpillar who'll tend your mood garden. Every good thing you notice plants a flower, and together we'll watch it grow.
        </T>
        <Card style={{ gap: 6 }}>
          <T weight="bold">Private by design</T>
          <T style={{ color: C.soft, lineHeight: 22 }}>
            No accounts, no sign-up, no ads and no tracking. Everything you write stays on this phone.
          </T>
        </Card>
        <Button
          label="Let's begin"
          onPress={() => {
            update({ onboarded: true });
            router.replace('/garden');
          }}
        />
        <T style={{ textAlign: 'center', color: C.soft, fontSize: 13 }}>Tester version</T>
      </ScrollView>
    </SafeAreaView>
  );
}
