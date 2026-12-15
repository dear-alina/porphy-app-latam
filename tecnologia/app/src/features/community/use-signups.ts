import { useCallback, useSyncExternalStore } from 'react';
import { useServices } from '@/platform/use-services';
import { SIGNUPS_KEY, type EventSignup } from './signups';

// The sign-ups of the account that is open; none while there is no session.
export function useSignups(): readonly EventSignup[] {
  const { keyValue, session } = useServices();
  const subscribe = useCallback((listener: () => void) => keyValue.subscribe(SIGNUPS_KEY, listener), [keyValue]);
  const text = useSyncExternalStore(subscribe, () => JSON.stringify(keyValue.get<EventSignup[]>(SIGNUPS_KEY) ?? []));
  const uid = session.current()?.uid;
  return (JSON.parse(text) as EventSignup[]).filter((s) => s.uid === uid);
}
