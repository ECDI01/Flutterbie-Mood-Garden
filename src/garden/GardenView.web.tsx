import { useEffect, useRef } from 'react';
import { View } from 'react-native';
import { GARDEN_HTML } from './gardenHtml';
import { GardenMsg } from './state';

// Web version (used only for checking screens in a browser).
const BRIDGE = `<script>window.ReactNativeWebView={postMessage:function(d){parent.postMessage({fb:d},'*')}};window.addEventListener('message',function(e){if(e.data&&e.data.fbSet)window.flutterbieSet(e.data.fbSet)});</script>`;
const HTML = GARDEN_HTML.replace('<head>', '<head>' + BRIDGE);

export function GardenView({ state, onMessage, fill }: { state: object; onMessage: (m: GardenMsg) => void; fill?: boolean }) {
  const ref = useRef<HTMLIFrameElement | null>(null);
  const json = JSON.stringify(state);
  useEffect(() => {
    const h = (e: MessageEvent) => {
      if (e.source !== ref.current?.contentWindow || !e.data?.fb) return;
      const m = JSON.parse(e.data.fb) as GardenMsg;
      if (m.type === 'ready') ref.current?.contentWindow?.postMessage({ fbSet: JSON.parse(json) }, '*');
      onMessage(m);
    };
    window.addEventListener('message', h);
    return () => window.removeEventListener('message', h);
  }, [json, onMessage]);
  useEffect(() => {
    ref.current?.contentWindow?.postMessage({ fbSet: JSON.parse(json) }, '*');
  }, [json]);
  return (
    <View style={fill ? { flex: 1 } : { width: '100%', aspectRatio: 390 / 420, borderRadius: 15, overflow: 'hidden' }}>
      {/* @ts-ignore web only */}
      <iframe ref={ref} srcDoc={HTML} style={{ border: 0, width: '100%', height: '100%' }} />
    </View>
  );
}
