import { createMemoryLocalDb } from '@/platform/local-db.memory';
import type { OwnField } from '@/shared/domain/profile';
import { createOwnFieldStore, ownFieldsOn } from './own-field-store';

function setup() {
  const db = createMemoryLocalDb();
  let t = 1000;
  const store = createOwnFieldStore(db, 'p1', () => (t += 1));
  let latest: readonly OwnField[] = [];
  store.observe((list) => (latest = list), () => {});
  return { db, store, fields: () => latest };
}

describe('own fields', () => {
  it('a field for every day comes back the next day (RF-17)', () => {
    const { store, fields } = setup();
    const f = store.add({ label: ' Dolor en el pecho ', kind: 'scale', block: 'symptoms', onlyDay: null });
    expect(f.code).toBe('own-1001');
    expect(f.label).toBe('Dolor en el pecho');
    expect(ownFieldsOn(fields(), '2026-12-04', 'symptoms').map((x) => x.label)).toEqual(['Dolor en el pecho']);
  });

  it('a one-day field shows only that day', () => {
    const { store, fields } = setup();
    store.add({ label: 'Mareo', kind: 'yes-no', block: 'symptoms', onlyDay: '2026-12-03' });
    expect(ownFieldsOn(fields(), '2026-12-03', 'symptoms')).toHaveLength(1);
    expect(ownFieldsOn(fields(), '2026-12-04', 'symptoms')).toHaveLength(0);
  });

  it('a suggestion keeps its code, and a feeling stays in the mood', () => {
    const { store, fields } = setup();
    store.add({ code: 'headache', label: 'Dolor de cabeza', kind: 'scale', block: 'symptoms', onlyDay: null });
    store.add({ label: 'Irritable', kind: 'scale', block: 'mood', onlyDay: null });
    expect(fields().map((f) => f.code)).toEqual(['headache', 'own-1002']);
    expect(ownFieldsOn(fields(), '2026-12-04', 'symptoms').map((f) => f.label)).toEqual(['Dolor de cabeza']);
    expect(ownFieldsOn(fields(), '2026-12-04', 'mood').map((f) => f.label)).toEqual(['Irritable']);
  });

  it('renaming keeps the code; archiving hides it from the next days', () => {
    const { store, fields } = setup();
    const f = store.add({ label: 'Dolor en el pecho', kind: 'scale', block: 'symptoms', onlyDay: null });
    store.rename(f, 'Dolor en el costado');
    expect(fields()[0]).toMatchObject({ code: f.code, label: 'Dolor en el costado' });
    store.archive(fields()[0]);
    expect(fields()).toHaveLength(1);
    expect(ownFieldsOn(fields(), '2026-12-05', 'symptoms')).toHaveLength(0);
  });

  it('a symptom of another condition shows only in that condition', () => {
    const { store, fields } = setup();
    store.add({ label: 'Sed', kind: 'yes-no', block: 'condition', conditionId: 'cond-diabetes', onlyDay: null });
    expect(ownFieldsOn(fields(), '2026-12-04', 'condition', 'cond-diabetes').map((f) => f.label)).toEqual(['Sed']);
    expect(ownFieldsOn(fields(), '2026-12-04', 'condition', 'cond-asma')).toEqual([]);
    expect(ownFieldsOn(fields(), '2026-12-04', 'symptoms')).toEqual([]);
  });
});
