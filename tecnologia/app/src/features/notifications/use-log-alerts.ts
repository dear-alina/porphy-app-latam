import { useEffect, useMemo, useState } from 'react';
import { useServices } from '@/platform/use-services';
import type { LogAlert } from './log-alert';
import { createLogAlertStore } from './log-alert-store';

export function useLogAlerts() {
  const { localDb, session, clock } = useServices();
  const uid = session.uid();
  const store = useMemo(() => createLogAlertStore(localDb, uid, clock.now), [localDb, uid, clock]);
  const [state, setState] = useState<{ uid: string; list: readonly LogAlert[] } | null>(null);
  useEffect(
    () =>
      store.observe(
        (list) => setState({ uid, list }),
        () => setState({ uid, list: [] }),
      ),
    [store, uid],
  );
  return { store, alerts: state?.uid === uid ? state.list : null };
}
