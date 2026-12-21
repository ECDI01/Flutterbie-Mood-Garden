import { useEffect, useRef, useState } from 'react';
import { Keyboard, Modal, Platform, Pressable, ScrollView, ScrollViewInstance, TextInput, View, ViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C } from '../lib/theme';
import { T } from './ui';

// A gentle bottom sheet. When the keyboard opens, the sheet rises above it and the box
// being typed in is scrolled into view (Casey, 21 Dec).
export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  const wrap = useRef<ViewInstance>(null);
  const scroll = useRef<ScrollViewInstance>(null);
  const y = useRef(0);
  const [lift, setLift] = useState(0);
  useEffect(() => {
    if (!open) return;
    const a = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow', (e) => {
      const kbTop = e.endCoordinates.screenY;
      wrap.current?.measureInWindow((_x, top, _w, h) => {
        setLift(Math.max(0, top + h - kbTop));
        setTimeout(() => {
          const input = TextInput.State.currentlyFocusedInput() as unknown as { measureInWindow?: (cb: (x: number, y: number, w: number, h: number) => void) => void } | null;
          input?.measureInWindow?.((_a, iy, _b, ih) => {
            const visibleBottom = kbTop - 16;
            if (iy + ih > visibleBottom) scroll.current?.scrollTo({ y: y.current + (iy + ih - visibleBottom), animated: true });
          });
        }, 120);
      });
    });
    const b = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide', () => setLift(0));
    return () => {
      a.remove();
      b.remove();
      setLift(0);
    };
  }, [open]);
  return (
    <Modal visible={open} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <View ref={wrap} collapsable={false} style={{ flex: 1, paddingBottom: lift }}>
        <Pressable style={{ flex: 1, backgroundColor: 'rgba(30,40,35,.35)' }} onPress={onClose} accessibilityLabel="Close" />
        <View style={{ backgroundColor: C.bg, borderTopLeftRadius: 22, borderTopRightRadius: 22, maxHeight: '80%', paddingBottom: lift ? 12 : insets.bottom + 12 }}>
          <View style={{ alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: C.border, marginTop: 10 }} />
          <ScrollView
            ref={scroll}
            keyboardShouldPersistTaps="handled"
            scrollEventThrottle={16}
            onScroll={(e) => (y.current = e.nativeEvent.contentOffset.y)}
            contentContainerStyle={{ padding: 20, gap: 12 }}
          >
            <T weight="heavy" style={{ fontSize: 22 }}>
              {title}
            </T>
            {children}
          </ScrollView>
        </View>
        {lift > 0 && <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: lift, backgroundColor: C.bg }} />}
      </View>
    </Modal>
  );
}
