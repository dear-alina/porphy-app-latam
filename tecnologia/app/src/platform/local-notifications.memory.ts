import type { LocalNotifications, NotificationPermission, PlannedNotification } from './local-notifications';

export type MemoryLocalNotifications = LocalNotifications & {
  setPermission(permission: NotificationPermission): void;
  readonly planned: readonly PlannedNotification[]; // what is scheduled now
  readonly shown: readonly Omit<PlannedNotification, 'at'>[]; // what was shown at once
  readonly settingsOpened: number;
  tap(route: string): void; // the person taps a notification
};

// Test and demo double: nothing is shown; what would be is kept to look at.
export function createMemoryLocalNotifications(opts: { permission?: NotificationPermission; grantOnRequest?: boolean } = {}): MemoryLocalNotifications {
  let permission = opts.permission ?? 'undetermined';
  const grantOnRequest = opts.grantOnRequest ?? true;
  let planned: PlannedNotification[] = [];
  const shown: Omit<PlannedNotification, 'at'>[] = [];
  const listeners = new Set<(route: string) => void>();
  let settingsOpened = 0;
  return {
    get planned() {
      return planned;
    },
    get shown() {
      return shown;
    },
    get settingsOpened() {
      return settingsOpened;
    },
    setPermission: (next) => (permission = next),
    tap: (route) => listeners.forEach((fn) => fn(route)),
    permission: async () => permission,
    async requestPermission() {
      if (permission === 'undetermined') permission = grantOnRequest ? 'granted' : 'denied';
      return permission;
    },
    async openSettings() {
      settingsOpened += 1;
    },
    async schedule(notification) {
      // As Android: it is kept without the permission, and the phone drops it when its time comes.
      planned = [...planned.filter((n) => n.id !== notification.id), notification].sort((a, b) => a.at - b.at);
    },
    async cancelAll() {
      planned = [];
    },
    scheduled: async () => planned,
    async showNow(notification) {
      if (permission === 'granted') shown.push(notification);
    },
    onOpen(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
