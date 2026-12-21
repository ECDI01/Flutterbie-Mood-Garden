import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Art, Bob, Button, Card, T, PaleInk } from '../components/ui';
import { butterflyOpenSvg } from '../lib/art';
import { success, toast } from '../lib/feedback';
import { focus } from '../lib/lifecycle';
import { Plan, PRO_FEATURES, pricesFor } from '../lib/pricing';
import { useStore } from '../lib/store';
import { C } from '../lib/theme';

export default function Paywall() {
  const { s, pro, update, accent } = useStore();
  const [plan, setPlan] = useState<Plan>('yearly');
  const prices = pricesFor(s.country);
  const close = () => (router.canGoBack() ? router.back() : router.replace('/garden'));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 12, paddingBottom: 40 }}>
        <Pressable onPress={close} accessibilityLabel="Close" style={{ alignSelf: 'flex-end', width: 40, height: 40, borderRadius: 20, backgroundColor: C.chip, alignItems: 'center', justifyContent: 'center' }}>
          <T weight="bold" style={{ fontSize: 16 }}>
            ✕
          </T>
        </Pressable>
        <View style={{ alignItems: 'center', gap: 4 }}>
          <Bob size={120}>
            <Art xml={butterflyOpenSvg(focus(s.fam).wing)} width={140} height={120} />
          </Bob>
          <T weight="heavy" style={{ fontSize: 28, textAlign: 'center' }}>
            Let your garden flourish
          </T>
          <T style={{ color: C.soft, textAlign: 'center', lineHeight: 22 }}>Flutterbie Pro helps you see what lifts you, and makes your garden even more magical.</T>
        </View>
        <Card style={{ gap: 8 }}>
          {PRO_FEATURES.map((f) => (
            <View key={f} style={{ flexDirection: 'row', gap: 10 }}>
              <T weight="heavy" style={{ color: accent.acc }}>
                ✓
              </T>
              <T weight="semibold" style={{ flex: 1, fontSize: 15, lineHeight: 21 }}>
                {f}
              </T>
            </View>
          ))}
        </Card>
        {pro ? (
          <Card style={{ alignItems: 'center', gap: 4, backgroundColor: accent.accs, borderColor: accent.accs }}>
            <T weight="heavy" style={{ fontSize: 18 }}>
              Pro is on. Thank you! 🌼
            </T>
            <T style={{ color: C.soft, textAlign: 'center' }}>In the tester app you can turn it off again in Settings.</T>
          </Card>
        ) : (
          <>
            {(Object.keys(prices) as Plan[]).map((k) => {
              const p = prices[k];
              const on = plan === k;
              return (
                <Pressable
                  key={k}
                  onPress={() => setPlan(k)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: on }}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 16, borderRadius: 16, backgroundColor: on ? accent.accs : C.card, borderWidth: 2, borderColor: on ? accent.acc : C.border }}
                >
                  <View style={{ flex: 1, gap: 2 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <T weight="heavy">{p.n}</T>
                      {k === 'yearly' && (
                        <View style={{ backgroundColor: accent.acc, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 }}>
                          <T weight="bold" style={{ color: '#fff', fontSize: 11 }}>
                            Best value
                          </T>
                        </View>
                      )}
                    </View>
                    {!!p.sub && <T style={{ color: C.soft, fontSize: 13 }}>{p.sub}</T>}
                  </View>
                  <T weight="heavy">{p.price}</T>
                </Pressable>
              );
            })}
            <Button
              label={plan === 'yearly' ? 'Start my free week' : 'Continue'}
              onPress={() => {
                update({ proTest: true });
                success();
                toast('Pro is on (tester app, no charge) 🌼');
                close();
              }}
            />
            <PaleInk><Card style={{ backgroundColor: '#fff8d6', borderColor: '#f3e3a0' }}>
              <T style={{ fontSize: 13, lineHeight: 19 }}>
                <T weight="bold" style={{ fontSize: 13 }}>
                  Tester app:
                </T>{' '}
                no money is taken. This button simply turns Pro on. Real purchases through Google Play arrive with the launch version.
              </T>
            </Card></PaleInk>
          </>
        )}
        <T style={{ color: C.soft, fontSize: 12, textAlign: 'center', lineHeight: 18 }}>
          Cancel any time in your Google Play settings. Support services and safety messages are always free.{' '}
          <T style={{ color: C.soft, fontSize: 12, textDecorationLine: 'underline' }} onPress={() => toast('Restoring purchases arrives with the launch version')}>
            Restore purchases
          </T>
        </T>
      </ScrollView>
    </SafeAreaView>
  );
}
