import { Modal, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C } from '../lib/theme';
import { T } from './ui';

// A gentle bottom sheet.
export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={open} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <Pressable style={{ flex: 1, backgroundColor: 'rgba(30,40,35,.35)' }} onPress={onClose} accessibilityLabel="Close" />
      <View style={{ backgroundColor: C.bg, borderTopLeftRadius: 22, borderTopRightRadius: 22, maxHeight: '80%', paddingBottom: insets.bottom + 12 }}>
        <View style={{ alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: C.border, marginTop: 10 }} />
        <ScrollView contentContainerStyle={{ padding: 20, gap: 12 }}>
          <T weight="heavy" style={{ fontSize: 22 }}>
            {title}
          </T>
          {children}
        </ScrollView>
      </View>
    </Modal>
  );
}
