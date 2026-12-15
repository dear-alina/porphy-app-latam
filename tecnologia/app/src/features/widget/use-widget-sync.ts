import { useEffect } from 'react';
import { useFeature } from '@/features/app-update';
import { todayLocal, useDailyLog, useLoggedCount } from '@/features/daily-log';
import { useServices } from '@/platform/use-services';

// Inside the app: the widget follows the log (saving or undoing the day changes the count and «Registrado hoy»).
export function useWidgetInside() {
  const { widget, clock } = useServices();
  const today = todayLocal(new Date(clock.now()));
  const log = useDailyLog(today);
  const count = useLoggedCount();
  const enabled = useFeature('widget');
  const ready = log.loaded && count !== null;
  useEffect(() => {
    if (ready) widget.refresh({ signedIn: true, loggedToday: log.logged, count: count ?? 0, day: today, enabled });
  }, [widget, ready, log.logged, count, today, enabled]);
}

// Without a session the widget says only «PorphyApp» and «Entrar».
export function useWidgetOutside(signedIn: boolean) {
  const { widget } = useServices();
  useEffect(() => {
    if (!signedIn) widget.refresh({ signedIn: false, loggedToday: false, count: 0, day: '', enabled: true });
  }, [widget, signedIn]);
}
