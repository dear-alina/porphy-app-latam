import { useEffect, useMemo, useState } from 'react';
import { useServices } from '@/platform/use-services';
import type { DailyEntry, LocalDate } from './daily-entry';
import { createDayStore } from './day-store';
import { daySummary, type DaySummary } from './day-summary';

// Every saved day, observed once for the week strip, the month sheet, the chosen day's line and the
// history of a field. `symptomLabels` names the symptom fields for «Otros síntomas».
export function useDaySummaries(symptomLabels: ReadonlyMap<string, string>) {
  const { localDb, keyValue, session, clock } = useServices();
  const days = useMemo(() => createDayStore(localDb, keyValue, session.uid(), session.deviceId(), clock.now), [localDb, keyValue, session, clock]);
  const [all, setAll] = useState<readonly DailyEntry[]>([]);
  useEffect(() => days.observeAll(setAll, () => setAll([])), [days]);
  const summaries = useMemo(() => {
    const map = new Map<LocalDate, DaySummary>();
    for (const day of all) map.set(day.entryDate, daySummary(day, symptomLabels));
    return map;
  }, [all, symptomLabels]);
  return { days: all, summaries };
}
