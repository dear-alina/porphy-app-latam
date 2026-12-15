import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { todayLocal, useLoggedDays } from '@/features/daily-log';
import type { LocalNotifications } from '@/platform/local-notifications';
import { useServices } from '@/platform/use-services';
import { dueAlerts } from './log-alert';
import type { Notice } from './plan';
import { useLogAlerts } from './use-log-alerts';
import { usePlan } from './use-plan';

// Clears what the app had scheduled and schedules the plan. One at a time, so two in a row never mix.
let queue: Promise<void> = Promise.resolve();
export function reschedule(notifications: LocalNotifications, plan: readonly Notice[]): Promise<void> {
  queue = queue
    .then(async () => {
      await notifications.cancelAll();
      for (const n of plan) await notifications.schedule({ id: n.id, title: n.text, body: '', at: n.at, route: n.route });
    })
    .catch(() => {});
  return queue;
}

// Lives while the person is inside the app: it keeps what is scheduled equal to the plan (on opening, on coming back
// to the front, and when a treatment, a dose, an event, the log or a preference changes), checks the notices about
// the log when a day is saved, and opens the screen of a tapped one.
export function useNoticesAgent(): void {
  const { notifications, clock } = useServices();
  const router = useRouter();
  const [, refresh] = useState(0);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => state === 'active' && refresh((n) => n + 1));
    return () => sub.remove();
  }, []);

  const plan = usePlan();
  const key = plan && JSON.stringify(plan);
  useEffect(() => {
    if (key !== null) void reschedule(notifications, JSON.parse(key) as Notice[]);
  }, [notifications, key]);
  // Signing out: the next person on this phone gets none of these.
  useEffect(() => () => void reschedule(notifications, []), [notifications]);

  const days = useLoggedDays();
  const { alerts, store } = useLogAlerts();
  const checked = useRef<typeof days>(null);
  useEffect(() => {
    if (!days || !alerts || checked.current === days) return;
    const first = checked.current === null;
    checked.current = days;
    if (first) return; // what was already saved on opening is not a new day
    const today = todayLocal(new Date(clock.now()));
    for (const { alert, text } of dueAlerts(alerts, days, today)) {
      store.notified(alert, today);
      void notifications.showNow({ id: alert.id, title: text, body: '', route: '/log' });
    }
  }, [days, alerts, store, notifications, clock]);

  useEffect(() => notifications.onOpen((route) => router.navigate(route as Parameters<typeof router.navigate>[0])), [notifications, router]);
}
