import { router } from 'expo-router';
import { Linking, Pressable, View } from 'react-native';
import { caterpillarSvg } from '../lib/art';
import { useStore } from '../lib/store';
import { countryOf } from '../lib/support';
import { C } from '../lib/theme';
import { Sheet } from './Sheet';
import { Art, Button, Card, T } from './ui';

// Shown after several low check-ins in a row. Always free, never alarming.
export function LowMoodSheet() {
  const { s, pendingSheet, setPendingSheet, accent } = useStore();
  const c = countryOf(s.country);
  const close = () => setPendingSheet('');
  return (
    <Sheet open={pendingSheet === 'low'} onClose={close} title="">
      <View style={{ alignItems: 'center', gap: 6 }}>
        <Art xml={caterpillarSvg()} width={120} height={80} />
        <T weight="heavy" style={{ fontSize: 22, textAlign: 'center' }}>
          Things have felt heavy lately
        </T>
        <T style={{ color: C.soft, textAlign: 'center', lineHeight: 22 }}>
          You've logged a few low days in a row. That's okay, and you don't have to carry it on your own. If it would help to talk to someone, these people are kind and ready to listen.
        </T>
      </View>
      <Card style={{ gap: 12 }}>
        {c.services.slice(0, 2).map((sv) => (
          <Pressable
            key={sv.name}
            accessibilityRole="button"
            onPress={() => Linking.openURL(sv.call ? `tel:${sv.call}` : sv.sms ? `sms:${sv.sms.to}` : `https://${sv.site}`).catch(() => {})}>
            <T weight="bold">
              {sv.name} <T weight="bold" style={{ color: accent.acc2 }}>{sv.contact}</T>
            </T>
            <T style={{ color: C.soft, fontSize: 14 }}>{sv.note}</T>
          </Pressable>
        ))}
      </Card>
      <Button
        label="See all support services"
        onPress={() => {
          close();
          router.push('/support');
        }}
      />
      <Button kind="soft" label="I'm okay for now, thanks" onPress={close} />
    </Sheet>
  );
}
