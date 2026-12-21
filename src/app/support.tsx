import { router } from 'expo-router';
import { Linking, Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card, T } from '../components/ui';
import { useStore } from '../lib/store';
import { countryOf, Service } from '../lib/support';
import { C } from '../lib/theme';

function open(sv: Service) {
  if (sv.call) Linking.openURL(`tel:${sv.call}`).catch(() => {});
  else if (sv.sms) Linking.openURL(`sms:${sv.sms.to}${sv.sms.body ? `?body=${encodeURIComponent(sv.sms.body)}` : ''}`).catch(() => {});
  else Linking.openURL(`https://${sv.site}`).catch(() => {});
}

export default function Support() {
  const { s, accent } = useStore();
  const c = countryOf(s.country);
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 14, paddingBottom: 40 }}>
        <Pressable onPress={() => router.back()} accessibilityRole="button" style={{ alignSelf: 'flex-start', paddingVertical: 6 }}>
          <T weight="semibold" style={{ color: C.soft }}>
            ‹ Back
          </T>
        </Pressable>
        <T weight="heavy" style={{ fontSize: 28 }}>
          Need support?
        </T>
        <T style={{ color: C.soft, lineHeight: 22 }}>You don't have to go through hard things alone. These services are free, confidential and kind.</T>
        <Card style={{ backgroundColor: '#fff0f0', borderColor: '#f4cccc' }}>
          <T style={{ color: '#5a2a2a' }}>
            <T weight="bold" style={{ color: '#5a2a2a' }}>
              In danger right now?
            </T>{' '}
            Call <T weight="bold" style={{ color: '#5a2a2a' }}>{c.emergency}</T> for emergency help.
          </T>
        </Card>
        <Card style={{ gap: 16 }}>
          {c.services.map((sv) => (
            <View key={sv.name} style={{ gap: 4 }}>
              <T weight="bold" style={{ fontSize: 17 }}>
                {sv.name}
              </T>
              <T style={{ color: C.soft, fontSize: 14, lineHeight: 20 }}>{sv.note}</T>
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 4, flexWrap: 'wrap' }}>
                <Pressable onPress={() => open(sv)} accessibilityRole="button" style={{ backgroundColor: accent.acc, borderRadius: 12, paddingVertical: 10, paddingHorizontal: 14 }}>
                  <T weight="bold" style={{ color: '#fff' }}>
                    {sv.call ? `Call ${sv.contact}` : sv.sms ? sv.contact : `Open ${sv.site}`}
                  </T>
                </Pressable>
                {(sv.call || sv.sms) && (
                  <Pressable onPress={() => Linking.openURL(`https://${sv.site}`).catch(() => {})} accessibilityRole="link" style={{ backgroundColor: accent.accs, borderRadius: 12, paddingVertical: 10, paddingHorizontal: 14 }}>
                    <T weight="bold" style={{ color: accent.acc2 }}>
                      {sv.site}
                    </T>
                  </Pressable>
                )}
              </View>
            </View>
          ))}
        </Card>
        <T style={{ color: C.soft, fontSize: 14 }}>
          Showing services for <T weight="bold" style={{ fontSize: 14 }}>{c.name}</T>. You can change your country in Settings.
        </T>
        {c.code !== 'XX' && (
          <Card style={{ gap: 4 }}>
            <T weight="bold">Somewhere else?</T>
            <Pressable onPress={() => Linking.openURL('https://findahelpline.com').catch(() => {})} accessibilityRole="link">
              <T style={{ color: C.soft, fontSize: 14 }}>
                <T weight="bold" style={{ color: accent.acc2, fontSize: 14 }}>findahelpline.com</T> lists free helplines in 175+ countries.
              </T>
            </Pressable>
          </Card>
        )}
        <T style={{ color: C.soft, fontSize: 13, lineHeight: 19 }}>
          Support services are always free. Flutterbie is a journal and wellbeing tool. It isn't a medical or crisis service.
        </T>
      </ScrollView>
    </SafeAreaView>
  );
}
