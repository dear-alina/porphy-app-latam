import { useEffect, useMemo, useState } from 'react';
import { useServices } from '@/platform/use-services';
import type { Lesion } from './lesion';
import { createLesionStore } from './lesion-store';

// The person's skin lesions, deleted ones included until they are purged. null while they are being read.
export function useLesions() {
  const { localDb, session, clock } = useServices();
  const uid = session.uid();
  const store = useMemo(() => createLesionStore(localDb, uid, clock.now), [localDb, uid, clock]);
  const [lesions, setLesions] = useState<{ uid: string; list: readonly Lesion[] } | null>(null);
  useEffect(() => store.observe((list) => setLesions({ uid, list }), () => setLesions({ uid, list: [] })), [store, uid]);
  return { store, lesions: lesions?.uid === uid ? lesions.list : null };
}
