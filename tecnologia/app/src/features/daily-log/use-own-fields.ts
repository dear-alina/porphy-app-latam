import { useEffect, useMemo, useState } from 'react';
import { useServices } from '@/platform/use-services';
import type { OwnField } from '@/shared/domain/profile';
import { createOwnFieldStore } from './own-field-store';

// The person's own fields, archived ones included. null while they are being read.
export function useOwnFields() {
  const { localDb, session, clock } = useServices();
  const uid = session.uid();
  const store = useMemo(() => createOwnFieldStore(localDb, uid, clock.now), [localDb, uid, clock]);
  const [fields, setFields] = useState<{ uid: string; list: readonly OwnField[] } | null>(null);
  useEffect(() => store.observe((list) => setFields({ uid, list }), () => setFields({ uid, list: [] })), [store, uid]);
  return { store, fields: fields?.uid === uid ? fields.list : null };
}
