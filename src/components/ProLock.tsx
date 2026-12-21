import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { useStore } from '../lib/store';
import { C } from '../lib/theme';
import { Card, T } from './ui';

// Shows Pro content, or a gentle locked card on Free.
export function ProLock({ title, blurb, children }: { title: string; blurb: string; children: React.ReactNode }) {
  const { pro, accent } = useStore();
  if (pro) return <>{children}</>;
  return (
    <Pressable onPress={() => router.push('/paywall')} accessibilityRole="button" accessibilityHint="Opens the Pro page">
    <Card style={{ gap: 6, backgroundColor: accent.accs, borderColor: accent.accs }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <T weight="bold" style={{ fontSize: 17 }}>
          {title}
        </T>
        <T weight="bold" style={{ color: accent.acc2, fontSize: 13 }}>
          🔒 Pro
        </T>
      </View>
      <T style={{ color: C.ink, fontSize: 14, lineHeight: 20 }}>{blurb}</T>
      <View style={{ alignSelf: 'flex-start', marginTop: 4, backgroundColor: accent.acc, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 7 }}>
        <T weight="bold" style={{ color: '#fff', fontSize: 14 }}>
          See Pro
        </T>
      </View>
    </Card>
    </Pressable>
  );
}
