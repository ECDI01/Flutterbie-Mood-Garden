import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { Keyboard, KeyboardEvent, Platform, ScrollView, ScrollViewInstance, ScrollViewProps, TextInput, View, ViewInstance } from 'react-native';

// A ScrollView that keeps the box you're typing in above the phone's keyboard (Casey, 21 Dec).
// Android now draws apps edge to edge, so the keyboard covers the screen instead of shrinking it.
// We measure how much of this view the keyboard covers, add that much space at the bottom, and
// scroll the focused box up into view.
export const KeyboardScroll = forwardRef<ScrollViewInstance | null, ScrollViewProps & { children: React.ReactNode }>(function KeyboardScroll({ children, contentContainerStyle, onScroll, ...rest }, outer) {
  const scroll = useRef<ScrollViewInstance>(null);
  const box = useRef<ViewInstance>(null);
  const y = useRef(0);
  const [pad, setPad] = useState(0);
  useImperativeHandle(outer, () => scroll.current as ScrollViewInstance);

  useEffect(() => {
    const show = (e: KeyboardEvent) => {
      const kbTop = e.endCoordinates.screenY;
      box.current?.measureInWindow((_x, top, _w, h) => {
        const cover = Math.max(0, top + h - kbTop);
        setPad(cover);
        // Give the layout a moment, then lift the focused box above the keyboard.
        setTimeout(() => {
          const input = TextInput.State.currentlyFocusedInput() as unknown as { measureInWindow?: (cb: (x: number, y: number, w: number, h: number) => void) => void } | null;
          input?.measureInWindow?.((_a, iy, _b, ih) => {
            const visibleBottom = Math.min(kbTop, top + h) - 16;
            const want = iy + Math.min(ih, visibleBottom - Math.max(top, 0) - 24);
            if (want > visibleBottom) scroll.current?.scrollTo({ y: y.current + (want - visibleBottom), animated: true });
          });
        }, 80);
      });
    };
    const a = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow', show);
    const b = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide', () => setPad(0));
    return () => {
      a.remove();
      b.remove();
    };
  }, []);

  return (
    <View ref={box} style={{ flex: 1 }} collapsable={false}>
      <ScrollView
        ref={scroll}
        keyboardShouldPersistTaps="handled"
        scrollEventThrottle={16}
        onScroll={(e) => {
          y.current = e.nativeEvent.contentOffset.y;
          onScroll?.(e);
        }}
        contentContainerStyle={[contentContainerStyle, { paddingBottom: ((contentContainerStyle as { paddingBottom?: number } | undefined)?.paddingBottom ?? 0) + pad }]}
        {...rest}
      >
        {children}
      </ScrollView>
    </View>
  );
});
