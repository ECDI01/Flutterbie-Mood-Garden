import React, { useEffect, useRef } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { GARDEN_HTML } from './gardenHtml';
import { GardenMsg } from './state';

// The library's types don't match this React version yet, so describe what we use.
type WVRef = { injectJavaScript: (js: string) => void };
const WV = WebView as unknown as React.ComponentType<Record<string, unknown> & { ref?: React.Ref<WVRef> }>;

// The living garden, drawn with the approved preview's artwork and animations.
// hero: full width with no rounded corners, and extraTop px of sky above the drawing (for the page header).
export function GardenView({ state, onMessage, fill, hero, extraTop = 0 }: { state: object; onMessage: (m: GardenMsg) => void; fill?: boolean; hero?: boolean; extraTop?: number }) {
  const { width } = useWindowDimensions();
  const ref = useRef<WVRef>(null);
  const ready = useRef(false);
  const json = JSON.stringify(state);
  const send = () => ref.current?.injectJavaScript(`window.flutterbieSet(${json});true;`);
  useEffect(() => {
    if (ready.current) send();
  }, [json]);
  return (
    <View style={fill ? { flex: 1 } : hero ? { width, height: (width * 420) / 390 + extraTop, overflow: 'hidden', backgroundColor: '#d8e6f2' } : { width: '100%', aspectRatio: 390 / 420, borderRadius: 15, overflow: 'hidden', backgroundColor: '#d8e6f2' }}>
      <WV
        ref={ref}
        source={{ html: GARDEN_HTML }}
        originWhitelist={['*']}
        scrollEnabled={false}
        overScrollMode="never"
        style={{ backgroundColor: 'transparent' }}
        onMessage={(e: { nativeEvent: { data: string } }) => {
          const m = JSON.parse(e.nativeEvent.data) as GardenMsg;
          if (m.type === 'ready') {
            ready.current = true;
            send();
          }
          onMessage(m);
        }}
      />
    </View>
  );
}
