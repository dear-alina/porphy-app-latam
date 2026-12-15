import { useCallback, useSyncExternalStore } from 'react';
import { useServices } from '@/platform/use-services';

// «Preguntarme si sigo con un tratamiento» of «Mis avisos», on until the person turns it off. The preferences of the
// notices live in the phone (decision 7); this is the only one «Cuidados» reads.
export const NOTICE_PREFS_KEY = 'notifications.prefs';

export function useStillAsks(): boolean {
  const { keyValue } = useServices();
  const subscribe = useCallback((listener: () => void) => keyValue.subscribe(NOTICE_PREFS_KEY, listener), [keyValue]);
  return useSyncExternalStore(subscribe, () => keyValue.get<{ stillTaking?: boolean }>(NOTICE_PREFS_KEY)?.stillTaking !== false);
}
