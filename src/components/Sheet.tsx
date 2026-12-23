import { Modal, Pressable, View } from 'react-native';
import { KeyboardAwareScrollView, useReanimatedKeyboardAnimation } from 'react-native-keyboard-controller';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C } from '../lib/theme';
import { T } from './ui';

// A gentle bottom sheet. When the keyboard opens, the sheet rises with it (frame by frame) and
// the box being typed in is scrolled into view (Casey, 21 Dec).
export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  return (
    <Modal visible={open} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <SheetBody onClose={onClose} title={title}>
        {children}
      </SheetBody>
    </Modal>
  );
}

function SheetBody({ onClose, title, children }: { onClose: () => void; title: string; children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  const { height } = useReanimatedKeyboardAnimation(); // 0 when closed, minus the keyboard height when open
  const lift = useAnimatedStyle(() => ({ paddingBottom: Math.max(0, -height.value) }));
  return (
    <Animated.View style={[{ flex: 1, backgroundColor: 'transparent' }, lift]}>
      <Pressable style={{ flex: 1, backgroundColor: 'rgba(30,40,35,.35)' }} onPress={onClose} accessibilityLabel="Close" />
      <View style={{ backgroundColor: C.bg, borderTopLeftRadius: 22, borderTopRightRadius: 22, maxHeight: '80%', paddingBottom: insets.bottom + 12 }}>
        <View style={{ alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: C.border, marginTop: 10 }} />
        <KeyboardAwareScrollView bottomOffset={24} keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 20, gap: 12 }}>
          <T weight="heavy" style={{ fontSize: 22 }}>
            {title}
          </T>
          {children}
        </KeyboardAwareScrollView>
      </View>
    </Animated.View>
  );
}
