import { useEffect, useMemo, useState } from 'react';
import { useProfileState } from '@/features/access-profile';
import { useServices } from '@/platform/use-services';
import type { Condition } from './condition';
import { createConditionStore } from './condition-store';

// The person's other conditions, taken-out ones included. null while they are being read.
// The ones written at onboarding (`otherConditions`) come to the list here, the first time it is read, so they are
// in «Mi perfil» too without opening the log first. A failed read seeds nothing: the list is unknown, not empty.
export function useConditions() {
  const { localDb, session, clock } = useServices();
  const uid = session.uid();
  const store = useMemo(() => createConditionStore(localDb, uid, clock.now), [localDb, uid, clock]);
  const [state, setState] = useState<{ uid: string; list: readonly Condition[]; failed: boolean } | null>(null);
  useEffect(
    () =>
      store.observe(
        (list) => setState({ uid, list, failed: false }),
        () => setState({ uid, list: [], failed: true }),
      ),
    [store, uid],
  );
  const current = state?.uid === uid ? state : null;

  const profile = useProfileState(uid);
  const fromOnboarding = profile.status === 'ready' || profile.status === 'terms-outdated' ? profile.profile.otherConditions : null;
  const read = current && !current.failed ? current.list : null;
  useEffect(() => {
    if (fromOnboarding && read) store.seedFromProfile(read, fromOnboarding);
  }, [fromOnboarding, read, store]);

  return { store, conditions: current ? current.list : null };
}
