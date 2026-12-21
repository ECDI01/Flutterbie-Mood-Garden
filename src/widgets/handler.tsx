import type { WidgetTaskHandlerProps } from 'react-native-android-widget';
import { loadState, WIDGETS } from './widgets';

// Runs in the background when Android asks a widget to draw itself.
export async function widgetTaskHandler({ widgetInfo, widgetAction, renderWidget }: WidgetTaskHandlerProps) {
  if (widgetAction === 'WIDGET_DELETED') return;
  const W = WIDGETS[widgetInfo.widgetName as keyof typeof WIDGETS];
  if (!W) return;
  renderWidget(<W s={await loadState()} />);
}
