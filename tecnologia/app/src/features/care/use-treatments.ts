import { useEffect, useMemo, useState } from 'react';
import { useServices } from '@/platform/use-services';
import type { Dose, Treatment } from './treatment';
import { createTreatmentStore } from './treatment-store';

const NO_DOSES: ReadonlyMap<string, readonly Dose[]> = new Map();

// The person's treatments and the doses of each. `treatments` is null while they are being read; a failed read
// leaves them empty.
export function useTreatments() {
  const { localDb, session, clock } = useServices();
  const uid = session.uid();
  const store = useMemo(() => createTreatmentStore(localDb, uid, clock.now), [localDb, uid, clock]);
  const [state, setState] = useState<{ uid: string; list: readonly Treatment[] } | null>(null);
  const [doses, setDoses] = useState<{ uid: string; byId: ReadonlyMap<string, readonly Dose[]> }>({ uid, byId: NO_DOSES });
  useEffect(() => store.observe((list) => setState({ uid, list }), () => setState({ uid, list: [] })), [store, uid]);

  const treatments = state?.uid === uid ? state.list : null;
  // One listener per treatment, kept while the treatment exists.
  const ids = (treatments ?? []).map((t) => t.id).sort().join('|');
  useEffect(() => {
    const keep = (id: string) => (list: readonly Dose[]) => setDoses((before) => ({ uid, byId: new Map(before.uid === uid ? before.byId : NO_DOSES).set(id, list) }));
    const stops = (ids ? ids.split('|') : []).map((id) => store.observeDoses(id, keep(id), () => keep(id)([])));
    return () => stops.forEach((stop) => stop());
  }, [ids, store, uid]);

  return { store, treatments, doses: doses.uid === uid ? doses.byId : NO_DOSES };
}
