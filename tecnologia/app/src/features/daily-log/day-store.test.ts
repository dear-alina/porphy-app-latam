import { createMemoryKeyValue } from '@/platform/key-value.memory';
import { createMemoryLocalDb } from '@/platform/local-db.memory';
import { addDays } from '@/shared/domain/date-label';
import { emptyDay, withValue, type DailyEntry } from './daily-entry';
import { createDayStore } from './day-store';
import { fieldHistory } from './field-history';

function setup() {
  const db = createMemoryLocalDb();
  const store = createDayStore(db, createMemoryKeyValue(), 'p1', 'phone-a', () => 1);
  let all: readonly DailyEntry[] = [];
  store.observeAll((d) => (all = d), () => {});
  return { db, store, all: () => all };
}

describe('day store', () => {
  it('removes a deleted field from a whole year of days and leaves the rest', async () => {
    const { store, all } = setup();
    for (let i = 0; i < 365; i += 1) {
      let day = withValue(emptyDay(addDays('2026-12-04', -i)), 'abdominal-pain', i % 11);
      if (i % 3 === 0) day = withValue(day, 'own-1', 5);
      void store.save(day);
    }
    expect(all().filter((d) => 'own-1' in d.values)).toHaveLength(122);

    expect(await store.removeValueEverywhere('own-1')).toBe(122);
    expect(all()).toHaveLength(365);
    expect(all().some((d) => 'own-1' in d.values)).toBe(false);
    expect(all().every((d) => typeof d.values['abdominal-pain'] === 'number')).toBe(true);
  });

  it('reads a day saved before the period existed', () => {
    const { db, all } = setup();
    db.seed('patients/p1/days/2026-12-01', { entryDate: '2026-12-01', symptoms: 'none', values: {}, mood: null, erVisit: false, hospitalStay: false, updatedAt: 1, deviceId: 'x' });
    expect(all()[0]).toEqual({ ...emptyDay('2026-12-01'), symptoms: 'none' });
  });
});

describe('field history', () => {
  it('goes from the newest day to the oldest and skips days without a value (RF-18)', () => {
    const days = [
      withValue(emptyDay('2026-12-01'), 'own-1', 6),
      withValue(emptyDay('2026-12-02'), 'fatigue', true),
      withValue(emptyDay('2026-12-03'), 'own-1', 2),
    ];
    expect(fieldHistory(days, 'own-1')).toEqual([
      { date: '2026-12-03', value: 2 },
      { date: '2026-12-01', value: 6 },
    ]);
  });
});
