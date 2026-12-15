import * as Notifications from 'expo-notifications';
import { AndroidImportance, AndroidNotificationVisibility } from 'expo-notifications';
import { Linking, Platform } from 'react-native';
import type { LocalNotifications, NotificationPermission, PlannedNotification } from './local-notifications';

const CHANNEL = 'reminders';

// Dated notifications, never exact alarms (decision 7): Android may delay them a few minutes in battery saving.
export function createExpoLocalNotifications(): LocalNotifications {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
  });
  const channel =
    Platform.OS === 'android'
      ? Notifications.setNotificationChannelAsync(CHANNEL, { name: 'Recordatorios', importance: AndroidImportance.DEFAULT, lockscreenVisibility: AndroidNotificationVisibility.PRIVATE })
      : Promise.resolve(null);
  const outcome = (p: { granted: boolean; canAskAgain: boolean }): NotificationPermission => (p.granted ? 'granted' : p.canAskAgain ? 'undetermined' : 'denied');
  const content = (n: Omit<PlannedNotification, 'at'>) => ({ title: n.title, body: n.body, data: { route: n.route ?? null, id: n.id } });
  const routeOf = (response: Notifications.NotificationResponse | null | undefined): string | null => {
    const route = response?.notification.request.content.data?.route;
    return typeof route === 'string' ? route : null;
  };
  return {
    permission: async () => outcome(await Notifications.getPermissionsAsync()),
    async requestPermission() {
      await channel; // Android 13 only shows the prompt once a channel exists
      const result = await Notifications.requestPermissionsAsync();
      return result.granted ? 'granted' : 'denied';
    },
    openSettings: () => Linking.openSettings(),
    async schedule(n) {
      await channel;
      await Notifications.scheduleNotificationAsync({
        identifier: n.id,
        content: { ...content(n), data: { ...content(n).data, at: n.at } },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(n.at), channelId: CHANNEL },
      });
    },
    cancelAll: () => Notifications.cancelAllScheduledNotificationsAsync(),
    async scheduled() {
      const all = await Notifications.getAllScheduledNotificationsAsync();
      return all
        .map((r) => {
          const data = r.content.data ?? {};
          return { id: r.identifier, title: r.content.title ?? '', body: r.content.body ?? '', at: typeof data.at === 'number' ? data.at : 0, route: typeof data.route === 'string' ? data.route : undefined };
        })
        .sort((a, b) => a.at - b.at);
    },
    async showNow(n) {
      await channel;
      await Notifications.scheduleNotificationAsync({ identifier: n.id, content: content(n), trigger: Platform.OS === 'android' ? { channelId: CHANNEL } : null });
    },
    onOpen(listener) {
      // The notification that opened the app, then every tap while it is open.
      void Notifications.getLastNotificationResponseAsync().then((last) => {
        const route = routeOf(last);
        if (!route) return;
        Notifications.clearLastNotificationResponse(); // once: listening again must not open it again
        listener(route);
      });
      const sub = Notifications.addNotificationResponseReceivedListener((response) => {
        const route = routeOf(response);
        if (route) listener(route);
      });
      return () => sub.remove();
    },
  };
}
