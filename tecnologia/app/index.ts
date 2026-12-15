import 'expo-router/entry';
import { Platform } from 'react-native';

// The app's entry: Expo Router, and on Android the log widget's task (RF-50), which may run with the app closed.
if (Platform.OS === 'android') {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  (require('./src/platform/widget-task.android') as typeof import('./src/platform/widget-task.android')).registerLogWidget();
}
