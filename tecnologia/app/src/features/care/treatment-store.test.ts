import { createMemoryLocalDb } from '@/platform/local-db.memory';
import type { Dose, Treatment, TreatmentInput } from './treatment';
import { createTreatmentStore } from './treatment-store';

const UID = 'synthetic-patient-01';
const givlaari: TreatmentInput = {
  name: 'Givlaari',
  kind: 'medicine',
  dose: { amount: 2.5, unit: 'mg_per_kg' },
  route: 'subcutaneous',
  schedule: { mode: 'every', every: 1, unit: 'months', lastTime: '2026-12-09T09:00' },
  forCondition: null,
  status: 'active',
  startedOn: '2026-12-09',
  stoppedOn: null,
  remind: true,
  instructions: '',
};

function setup() {
  const db = createMemoryLocalDb();
  const store = createTreatmentStore(db, UID, () => 100);
  let list: readonly Treatment[] = [];
  let doses: readonly Dose[] = [];
  store.observe((l) => (list = l), () => undefined);
  const watch = (id: string) => store.observeDoses(id, (l) => (doses = l), () => undefined);
  return { db, store, watch, list: () => list, doses: () => doses };
}

describe('the treatments and their doses', () => {
  it('adds one without network, and it goes up with the account', () => {
    const { db, store, list } = setup();
    const t = store.add(givlaari);
    expect(list()).toEqual([t]);
    expect(db.uploaded).toBe(0);
    db.goOnline();
    expect(db.uploaded).toBe(1);
  });

  it('answering the same dose twice changes it; it does not add another', () => {
    const { store, watch, doses } = setup();
    const t = store.add(givlaari);
    watch(t.id);
    const dose: Dose = { id: '2027-01-09_0900', date: '2027-01-09', time: '09:00', slot: '09:00', answer: 'yes' };
    store.setDose(t.id, dose);
    store.setDose(t.id, { ...dose, answer: 'no' });
    expect(doses()).toEqual([{ ...dose, answer: 'no' }]);
    store.removeDose(t.id, dose.id);
    expect(doses()).toEqual([]);
  });

  it('stopping it keeps the day and turns its reminder off', () => {
    const { store, list } = setup();
    store.stop(store.add(givlaari), '2026-12-10');
    expect(list()[0]).toMatchObject({ status: 'stopped', stoppedOn: '2026-12-10', remind: false });
  });

  it('deleting it takes its doses too', () => {
    const { db, store, watch, list, doses } = setup();
    const t = store.add(givlaari);
    watch(t.id);
    store.setDose(t.id, { id: 'd1', date: '2026-12-10', time: '14:20', slot: null, answer: 'yes' });
    store.remove(t, doses());
    expect(list()).toEqual([]);
    expect(db.peek(`patients/${UID}/treatments/${t.id}/doses/d1`)).toBeNull();
  });
});
