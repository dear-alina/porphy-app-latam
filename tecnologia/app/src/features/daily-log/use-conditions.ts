import { useEffect, useMemo, useState } from 'react';
import { useServices } from '@/platform/use-services';
import type { Condition } from './condition';
import { createConditionStore } from './condition-store';

// The person's other conditions, taken-out ones included. null while they are being read.
export function useConditions() {
  const { localDb, session, clock } = useServices();
  const uid = session.uid();
  const store = useMemo(() => createConditionStore(localDb, uid, clock.now), [localDb, uid, clock]);
  const [list, setList] = useState<{ uid: string; list: readonly Condition[] } | null>(null);
  useEffect(() => store.observe((l) => setList({ uid, list: l }), () => setList({ uid, list: [] })), [store, uid]);
  return { store, conditions: list?.uid === uid ? list.list : null };
}
