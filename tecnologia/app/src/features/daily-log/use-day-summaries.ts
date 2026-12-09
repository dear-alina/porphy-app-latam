import { useEffect, useMemo, useState } from 'react';
import { useServices } from '@/platform/use-services';
import type { DailyEntry, LocalDate } from './daily-entry';
import { createDayStore } from './day-store';
import { daySummary, type DaySummary } from './day-summary';

// Every saved day, observed once for the week strip, the month sheet, the chosen day's line and the
// history of a field. `symptomCodes` are the fields that give a day its colour.
export function useDaySummaries(symptomCodes: ReadonlySet<string>) {
  const { localDb, keyValue, session, clock } = useServices();
  const days = useMemo(() => createDayStore(localDb, keyValue, session.uid(), session.deviceId(), clock.now), [localDb, keyValue, session, clock]);
  const [all, setAll] = useState<readonly DailyEntry[]>([]);
  useEffect(() => days.observeAll(setAll, () => setAll([])), [days]);
  const summaries = useMemo(() => {
    const map = new Map<LocalDate, DaySummary>();
    for (const day of all) map.set(day.entryDate, daySummary(day, symptomCodes));
    return map;
  }, [all, symptomCodes]);
  return { days: all, summaries };
}
