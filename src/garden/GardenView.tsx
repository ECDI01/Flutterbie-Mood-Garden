import React, { useEffect, useRef } from 'react';
import { View } from 'react-native';
import { WebView } from 'react-native-webview';
import { GARDEN_HTML } from './gardenHtml';
import { GardenMsg } from './state';

// The library's types don't match this React version yet, so describe what we use.
type WVRef = { injectJavaScript: (js: string) => void };
const WV = WebView as unknown as React.ComponentType<Record<string, unknown> & { ref?: React.Ref<WVRef> }>;

// The living garden, drawn with the approved preview's artwork and animations.
export function GardenView({ state, onMessage, fill }: { state: object; onMessage: (m: GardenMsg) => void; fill?: boolean }) {
  const ref = useRef<WVRef>(null);
  const ready = useRef(false);
  const json = JSON.stringify(state);
  const send = () => ref.current?.injectJavaScript(`window.flutterbieSet(${json});true;`);
  useEffect(() => {
    if (ready.current) send();
  }, [json]);
  return (
    <View style={fill ? { flex: 1 } : { width: '100%', aspectRatio: 390 / 420, borderRadius: 15, overflow: 'hidden', backgroundColor: '#d8e6f2' }}>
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
