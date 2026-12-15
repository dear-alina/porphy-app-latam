import { useState } from 'react';
import { useServices } from '@/platform/use-services';
import { birthDateError, parseBirthDate, typedBirthDate } from '@/shared/domain/birth-date';
import { toLocalDate } from '@/shared/domain/date-label';
import type { Treatment } from './treatment';
import type { TreatmentStore } from './treatment-store';

// «Lo dejé»: asks only «Dejé el», with today by default, and the treatment goes to «Detenido».
export function useStopTreatment(store: TreatmentStore) {
  const { clock } = useServices();
  const today = toLocalDate(new Date(clock.now()));
  const [target, setTarget] = useState<Treatment | null>(null);
  const [typed, setTyped] = useState('');
  const date = parseBirthDate(typed, today);
  return {
    name: target?.name ?? null,
    typed,
    setTyped,
    error: birthDateError(typed, today),
    canSave: date !== null,
    ask: (t: Treatment) => {
      setTyped(typedBirthDate(today));
      setTarget(t);
    },
    close: () => setTarget(null),
    save: () => {
      if (target && date) store.stop(target, date);
      setTarget(null);
    },
  };
}

export type StopTreatmentModel = ReturnType<typeof useStopTreatment>;
