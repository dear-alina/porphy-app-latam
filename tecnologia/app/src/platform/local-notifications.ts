import type { Unsubscribe } from './local-db';

// Notifications the phone shows on its own, without connection (RF-25, RF-35). Only the adapter knows Expo's
// module. Nothing here names the porphyria: the texts come from the plan.
export type NotificationPermission = 'granted' | 'denied' | 'undetermined';

// `at`: when it shows, in epoch milliseconds. `route`: what opens when the person taps it.
export type PlannedNotification = { id: string; title: string; body: string; at: number; route?: string };

export type LocalNotifications = {
  permission(): Promise<NotificationPermission>;
  // Shows the system prompt (Android 13+); on older phones it answers what the settings say.
  requestPermission(): Promise<NotificationPermission>;
  openSettings(): Promise<void>;
  schedule(notification: PlannedNotification): Promise<void>;
  // Cancels everything the app scheduled.
  cancelAll(): Promise<void>;
  scheduled(): Promise<readonly PlannedNotification[]>;
  // One notification now (an alert about the log).
  showNow(notification: Omit<PlannedNotification, 'at'>): Promise<void>;
  // The route of a notification the person tapped, also the one that opened the app.
  onOpen(listener: (route: string) => void): Unsubscribe;
};
