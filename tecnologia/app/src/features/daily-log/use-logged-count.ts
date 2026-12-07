import { useEffect, useMemo, useState } from 'react';
import { useServices } from '@/platform/use-services';
import { createDayStore } from './day-store';

// The total of days logged, for Porphy on the home screen. null while it is being read.
export function useLoggedCount(): number | null {
  const { localDb, keyValue, session, clock } = useServices();
  const days = useMemo(() => createDayStore(localDb, keyValue, session.uid(), session.deviceId(), clock.now), [localDb, keyValue, session, clock]);
  const [count, setCount] = useState<number | null>(null);
  useEffect(() => days.observeLoggedCount(setCount, () => setCount(null)), [days]);
  return count;
}
