import { router } from 'expo-router';
import { Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SupportList } from '../components/SupportList';
import { T } from '../components/ui';
import { C } from '../lib/theme';

export default function Support() {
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
        <SupportList />
      </ScrollView>
    </SafeAreaView>
  );
}
