import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Switch, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CountryList, ScalePicker } from '../components/Pickers';
import { Sheet } from '../components/Sheet';
import { Art, Bob, Button, Card, T } from '../components/ui';
import { caterpillarSvg, miniFlowerSvg } from '../lib/art';
import { useStore } from '../lib/store';
import { C } from '../lib/theme';

const STEPS = 4;

export default function Onboarding() {
  const { s, accent, update } = useStore();
  const [step, setStep] = useState(0);
  const [moving, setMoving] = useState(false);

  const dots = (
    <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6, marginVertical: 10 }}>
      {Array.from({ length: STEPS }, (_, i) => (
        <View key={i} style={{ width: i === step ? 22 : 8, height: 8, borderRadius: 3, backgroundColor: i === step ? accent.acc : 'rgba(91,74,122,.2)' }} />
      ))}
    </View>
  );
  const next = () => setStep((x) => x + 1);
  const finish = () => {
    update({ onboarded: true });
    router.replace('/garden');
  };

  let body: React.ReactNode;
  if (step === 0)
    body = (
      <View style={{ alignItems: 'center', paddingTop: 30, gap: 14 }}>
        <Bob size={200}>
          <Art xml={caterpillarSvg()} width={200} height={133} />
        </Bob>
        <T weight="heavy" style={{ fontSize: 32, textAlign: 'center', lineHeight: 38 }}>
          Welcome to your{'\n'}Mood Garden
        </T>
        <T style={{ fontSize: 17, textAlign: 'center', color: C.soft, lineHeight: 24 }}>
          I'm Flutterbie. Every time you notice something good, we'll plant a flower together. Little by little, a garden grows. So might I.
        </T>
        <View style={{ alignSelf: 'stretch', gap: 8 }}>
          {dots}
          <Button label="Let's begin" onPress={next} />
          <Button kind="soft" label="Moving from another phone?" onPress={() => setMoving(true)} />
        </View>
      </View>
    );
  else if (step === 1)
    body = (
      <View style={{ gap: 12, paddingTop: 20 }}>
        <View style={{ alignItems: 'center' }}>
          <Art xml={miniFlowerSvg('daisy')} width={110} height={110} />
        </View>
        <T weight="heavy" style={{ fontSize: 28 }}>
          Private by design
        </T>
        {[
          ['No account. No sign-up.', 'Just open the app and start.'],
          ['Everything stays on your phone.', "Your entries never touch our servers, because we don't have any."],
          ['No tracking, no ads.', "Your feelings aren't for sale. Ever."],
        ].map(([a, b]) => (
          <Card key={a} style={{ gap: 4 }}>
            <T weight="bold">{a}</T>
            <T style={{ color: C.soft }}>{b}</T>
          </Card>
        ))}
        {dots}
        <Button label="Lovely" onPress={next} />
      </View>
    );
  else if (step === 2)
    body = (
      <View style={{ gap: 12, paddingTop: 20 }}>
        <T weight="heavy" style={{ fontSize: 28 }}>
          Where do you live?
        </T>
        <T style={{ color: C.soft, lineHeight: 22 }}>
          This sets your garden's seasons (summer blooms in December down under) and shows support services near you.
        </T>
        <CountryList value={s.country} onPick={(code) => update({ country: code })} />
        {dots}
        <Button label="Continue" onPress={next} />
      </View>
    );
  else
    body = (
      <View style={{ gap: 12, paddingTop: 20 }}>
        <T weight="heavy" style={{ fontSize: 28 }}>
          How should moods look?
        </T>
        <T style={{ color: C.soft }}>Pick whatever feels most like you. You can change it any time.</T>
        <ScalePicker value={s.scale} onPick={(k) => update({ scale: k })} />
        <Card style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ flex: 1 }}>
            <T weight="bold">Gentle reminder</T>
            <T style={{ color: C.soft, fontSize: 14 }}>A soft nudge at 8:00 pm</T>
          </View>
          <Switch value={s.reminder} onValueChange={(v) => update({ reminder: v })} trackColor={{ true: accent.acc, false: '#d5ddd7' }} thumbColor="#fff" />
        </Card>
        {dots}
        <Button label="Plant my garden" onPress={finish} />
      </View>
    );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: 40 }}>
        {step > 0 && (
          <Pressable onPress={() => setStep((x) => x - 1)} accessibilityRole="button" style={{ alignSelf: 'flex-start', paddingVertical: 6 }}>
            <T weight="semibold" style={{ color: C.soft }}>
              ‹ Back
            </T>
          </Pressable>
        )}
        {body}
      </ScrollView>
      <Sheet open={moving} onClose={() => setMoving(false)} title="Welcome back">
        <T style={{ color: C.soft, lineHeight: 22 }}>
          Restoring your Pro and your garden from a backup will arrive in a later tester version. For now, tap "Let's begin" to start a fresh garden.
        </T>
        <Button label="Okay" onPress={() => setMoving(false)} />
      </Sheet>
    </SafeAreaView>
  );
}

