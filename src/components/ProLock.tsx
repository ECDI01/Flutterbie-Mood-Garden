import { View } from 'react-native';
import { useStore } from '../lib/store';
import { C } from '../lib/theme';
import { Card, T } from './ui';

// Shows Pro content, or a gentle locked card on Free.
export function ProLock({ title, blurb, children }: { title: string; blurb: string; children: React.ReactNode }) {
  const { pro, accent } = useStore();
  if (pro) return <>{children}</>;
  return (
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
    </Card>
  );
}
