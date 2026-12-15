import type { LocalDb, Unsubscribe } from '@/platform/local-db';
import type { Dose, Treatment, TreatmentInput } from './treatment';

// The treatments, one document each in patients/{uid}/treatments/{id}, with their doses in a subcollection
// (decision 6): through the phone's cache like the log, so they open and are noted without network, and they
// travel with the account.
export function createTreatmentStore(db: LocalDb, uid: string, now: () => number) {
  const treatments = `patients/${uid}/treatments`;
  const doses = (id: string) => `${treatments}/${id}/doses`;
  const write = (t: Treatment): Treatment => {
    void db.set(`${treatments}/${t.id}`, t).server;
    return t;
  };

  return {
    observe(listener: (list: readonly Treatment[]) => void, onError: (error: Error) => void): Unsubscribe {
      return db.observeCollection<Treatment>(treatments, (docs) => listener([...docs.values()]), onError);
    },
    observeDoses(id: string, listener: (list: readonly Dose[]) => void, onError: (error: Error) => void): Unsubscribe {
      return db.observeCollection<Dose>(doses(id), (docs) => listener([...docs.values()]), onError);
    },
    add(input: TreatmentInput): Treatment {
      const createdAt = now();
      return write({ ...input, id: `tx-${createdAt}`, createdAt, askedStillTakingAt: null });
    },
    update(t: Treatment, input: TreatmentInput): Treatment {
      return write({ ...t, ...input });
    },
    // «Detenido» asks «Dejé el» and turns its reminders off; back to «Activo» clears the date.
    stop(t: Treatment, on: string): Treatment {
      return write({ ...t, status: 'stopped', stoppedOn: on, remind: false });
    },
    // «¿Lo sigues tomando?» is answered once.
    stillTaking(t: Treatment): Treatment {
      return write({ ...t, askedStillTakingAt: now() });
    },
    remove(t: Treatment, itsDoses: readonly Dose[]): void {
      for (const d of itsDoses) void db.remove(`${doses(t.id)}/${d.id}`).server;
      void db.remove(`${treatments}/${t.id}`).server;
    },
    setDose(treatmentId: string, dose: Dose): void {
      void db.set(`${doses(treatmentId)}/${dose.id}`, dose).server;
    },
    removeDose(treatmentId: string, doseId: string): void {
      void db.remove(`${doses(treatmentId)}/${doseId}`).server;
    },
  };
}

export type TreatmentStore = ReturnType<typeof createTreatmentStore>;
