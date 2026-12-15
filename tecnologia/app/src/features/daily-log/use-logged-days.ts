import { useEffect, useMemo, useState } from 'react';
import { useServices } from '@/platform/use-services';
import { isLogged, type DailyEntry } from './daily-entry';
import { createDayStore } from './day-store';

// Every day with something saved, for what reads the whole log (the emergency card, the export, the alerts).
// null while they are being read; a failed read gives none.
export function useLoggedDays(): readonly DailyEntry[] | null {
  const { localDb, keyValue, session, clock } = useServices();
  const uid = session.uid();
  const store = useMemo(() => createDayStore(localDb, keyValue, uid, session.deviceId(), clock.now), [localDb, keyValue, uid, session, clock]);
  const [state, setState] = useState<{ uid: string; days: readonly DailyEntry[] } | null>(null);
  useEffect(
    () =>
      store.observeAll(
        (all) => setState({ uid, days: all.filter(isLogged) }),
        () => setState({ uid, days: [] }),
      ),
    [store, uid],
  );
  return state?.uid === uid ? state.days : null;
}
