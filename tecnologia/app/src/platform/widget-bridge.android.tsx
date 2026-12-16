import { getWidgetInfo, requestPinWidget, requestWidgetUpdate, type WidgetTaskHandler } from 'react-native-android-widget';
import { toLocalDate } from '@/shared/domain/date-label';
import type { KeyValue } from './key-value';
import { LogWidget } from './log-widget.android';
import type { WidgetBridge, WidgetState } from './widget-bridge';
import { widgetView } from './widget-view';

export const WIDGET_STATE_KEY = 'widget.state';
const NAMES = ['LogSmall', 'LogWide'] as const;

const draw = (name: string, state: WidgetState | null, width: number, height: number) => (
  <LogWidget view={widgetView(state, toLocalDate(new Date()))} width={width} height={height} wide={name === 'LogWide'} />
);

// The state is kept in KeyValue, where the widget's own task reads it without Firestore (decision 13), and then
// Android is asked to paint the widgets again.
export function createAndroidWidgetBridge(keyValue: KeyValue): WidgetBridge {
  let last = '';
  return {
    refresh(state) {
      const text = JSON.stringify(state);
      if (text === last) return;
      last = text;
      keyValue.set(WIDGET_STATE_KEY, state);
      for (const name of NAMES) void requestWidgetUpdate({ widgetName: name, renderWidget: (info) => draw(name, state, info.width, info.height), widgetNotFound: () => {} }).catch(() => {});
    },
    supported: () => true,
    isPlaced: () =>
      Promise.all(NAMES.map((name) => getWidgetInfo(name))).then(
        (lists) => lists.some((l) => l.length > 0),
        () => false,
      ),
    // The small one: Android shows it and lets the person place it; the wide one is in the widget list.
    pin: () => requestPinWidget({ widgetName: 'LogSmall' }).catch(() => false),
  };
}

// Android's calls with the app closed: added, every 30 minutes (the day may have changed) and resized.
export function createWidgetTaskHandler(keyValue: () => KeyValue): WidgetTaskHandler {
  return async ({ widgetInfo, widgetAction, renderWidget }) => {
    if (widgetAction === 'WIDGET_DELETED' || widgetAction === 'WIDGET_CLICK') return;
    renderWidget(draw(widgetInfo.widgetName, keyValue().get<WidgetState>(WIDGET_STATE_KEY), widgetInfo.width, widgetInfo.height));
  };
}
