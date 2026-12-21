import { Pressable, View } from 'react-native';
import { C } from '../lib/theme';
import { T } from './ui';

export function ListRow({ title, sub, right, onPress, last }: { title: string; sub?: string; right?: React.ReactNode; onPress?: () => void; last?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 14,
        paddingHorizontal: 16,
        minHeight: 56,
        borderBottomWidth: last ? 0 : 1,
        borderBottomColor: C.border,
        backgroundColor: pressed ? C.chip : 'transparent',
      })}>
      <View style={{ flex: 1, paddingRight: 10 }}>
        <T weight="semibold">{title}</T>
        {sub ? <T style={{ color: C.soft, fontSize: 14, marginTop: 2 }}>{sub}</T> : null}
      </View>
      {right ?? (onPress ? <T style={{ color: C.soft, fontSize: 22 }}>›</T> : null)}
    </Pressable>
  );
}

export function List({ children }: { children: React.ReactNode }) {
  return <View style={{ backgroundColor: C.card, borderRadius: 15, borderWidth: 1, borderColor: C.border, overflow: 'hidden' }}>{children}</View>;
}
