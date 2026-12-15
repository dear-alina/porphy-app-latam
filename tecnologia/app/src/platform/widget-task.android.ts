import { registerWidgetTaskHandler } from 'react-native-android-widget';
import { createMmkvKeyValue } from './key-value.mmkv';
import { createWidgetTaskHandler } from './widget-bridge.android';

// Registered from the app's entry, before anything else: Android may start the JS only to paint the widget.
export function registerLogWidget() {
  registerWidgetTaskHandler(createWidgetTaskHandler(createMmkvKeyValue));
}
