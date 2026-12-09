import { useEffect, useMemo, useState } from 'react';
import { useServices } from '@/platform/use-services';
import type { DailyEntry, LocalDate } from './daily-entry';
import { createDayStore } from './day-store';

// The last day marked «Me quedé en el hospital», for «Última hospitalización» in Perfil (read only there).
export const lastHospitalStay = (days: readonly DailyEntry[]): LocalDate | null =>
  days.reduce<LocalDate | null>((last, d) => (d.hospitalStay && (last === null || d.entryDate > last) ? d.entryDate : last), null);

export function useLastHospitalStay(): LocalDate | null {
  const { localDb, keyValue, session, clock } = useServices();
  const days = useMemo(() => createDayStore(localDb, keyValue, session.uid(), session.deviceId(), clock.now), [localDb, keyValue, session, clock]);
  const [last, setLast] = useState<LocalDate | null>(null);
  useEffect(() => days.observeAll((all) => setLast(lastHospitalStay(all)), () => setLast(null)), [days]);
  return last;
}
