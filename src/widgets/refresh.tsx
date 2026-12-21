// Redraws any widgets on the home screen after the garden changes (Android only).
import { Platform } from 'react-native';
import type { AppState } from '../lib/store';

let timer: ReturnType<typeof setTimeout> | null = null;
export function refreshWidgets(s: AppState) {
  if (Platform.OS !== 'android') return;
  if (timer) clearTimeout(timer);
  timer = setTimeout(async () => {
    try {
      const { requestWidgetUpdate } = await import('react-native-android-widget');
      const { WIDGETS } = await import('./widgets');
      for (const [name, W] of Object.entries(WIDGETS)) await requestWidgetUpdate({ widgetName: name, renderWidget: () => <W s={s} /> });
    } catch {
      // widgets are a nice extra; never let them break the app
    }
  }, 800);
}
