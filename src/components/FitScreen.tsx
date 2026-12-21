import { useState } from 'react';
import { LayoutChangeEvent, View } from 'react-native';

// Shows its content without scrolling on any screen size: if the content is taller than
// the space available (small phone, or large system text), it's gently scaled down to fit.
export function FitScreen({ children }: { children: React.ReactNode }) {
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [scale, setScale] = useState(1);

  const onOuter = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (Math.abs(width - box.w) > 0.5 || Math.abs(height - box.h) > 0.5) setBox({ w: width, h: height });
  };
  // The content's natural height (laid out at full width, so it doesn't change with scale).
  const onInner = (e: LayoutChangeEvent) => {
    if (!box.h) return;
    const next = Math.min(1, box.h / e.nativeEvent.layout.height);
    if (Math.abs(next - scale) > 0.004) setScale(next);
  };

  return (
    <View style={{ flex: 1, overflow: 'hidden' }} onLayout={onOuter}>
      {box.w > 0 && (
        <View
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: box.w,
            height: box.h / scale,
            justifyContent: 'center',
            transformOrigin: 'top',
            transform: [{ scale }],
          }}>
          <View onLayout={onInner}>{children}</View>
        </View>
      )}
    </View>
  );
}
