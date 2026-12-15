import { useCallback, useMemo, useSyncExternalStore } from 'react';
import { NOTICE_PREFS_KEY, slotsOn, stillTakingDate, useTreatments } from '@/features/care';
import { useSignups } from '@/features/community';
import { todayLocal, useLoggedDays } from '@/features/daily-log';
import { useServices } from '@/platform/use-services';
import { DEFAULT_PREFS, planNotices, type Notice, type NoticePrefs } from './plan';

// The preferences of this phone, with their defaults.
export function usePrefs() {
  const { keyValue } = useServices();
  const subscribe = useCallback((listener: () => void) => keyValue.subscribe(NOTICE_PREFS_KEY, listener), [keyValue]);
  const text = useSyncExternalStore(subscribe, () => JSON.stringify(keyValue.get<Partial<NoticePrefs>>(NOTICE_PREFS_KEY) ?? {}));
  const prefs = useMemo<NoticePrefs>(() => ({ ...DEFAULT_PREFS, ...(JSON.parse(text) as Partial<NoticePrefs>) }), [text]);
  return { prefs, change: (next: Partial<NoticePrefs>) => keyValue.set(NOTICE_PREFS_KEY, { ...prefs, ...next }) };
}

// The plan from what the phone keeps now; null while it is being read, so nothing is cancelled by mistake.
export function usePlan(): readonly Notice[] | null {
  const { clock } = useServices();
  const { prefs } = usePrefs();
  const { treatments, doses } = useTreatments();
  const days = useLoggedDays();
  const events = useSignups();
  if (!treatments || !days) return null;
  const now = new Date(clock.now());
  const today = todayLocal(now);
  return planNotices({
    now,
    prefs,
    doseTimes: (date) =>
      treatments
        .filter((t) => t.remind)
        .flatMap((t) => slotsOn(t, date).filter((s) => !doses.get(t.id)?.some((d) => d.date === date && d.slot === s.time)))
        .map((s) => s.time),
    questionDates: treatments.flatMap((t) => stillTakingDate(t, doses.get(t.id) ?? []) ?? []),
    events,
    loggedToday: days.some((d) => d.entryDate === today),
  });
}
