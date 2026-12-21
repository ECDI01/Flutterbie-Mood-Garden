import { SafeAreaView } from 'react-native-safe-area-context';
import { C } from '../lib/theme';
import { T } from './ui';
import { KeyboardScroll } from './KeyboardScroll';

export function Screen({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: C.bg }}>
      <KeyboardScroll contentContainerStyle={{ padding: 20, gap: 16, paddingBottom: 40 }}>
        <T weight="heavy" style={{ fontSize: 28 }}>
          {title}
        </T>
        {children}
      </KeyboardScroll>
    </SafeAreaView>
  );
}
