import { createMemoryLocalDb } from '@/platform/local-db.memory';
import { conditionId, nextColor, type Condition } from './condition';
import { createConditionStore } from './condition-store';
import { emptyDay, isLogged, withCondition, withConditionValue } from './daily-entry';
import { dayLevel } from './day-level';
import { daySummary } from './day-summary';

function setup() {
  const db = createMemoryLocalDb();
  let t = 1000;
  const store = createConditionStore(db, 'p1', () => (t += 1));
  let latest: readonly Condition[] = [];
  store.observe((list) => (latest = list), () => {});
  return { store, list: () => latest };
}

describe('other conditions', () => {
  it('the same name is the same condition', () => {
    expect(conditionId('Diabetes')).toBe('cond-diabetes');
    expect(conditionId(' diabétes ')).toBe('cond-diabetes');
    expect(conditionId('Lupus eritematoso')).toBe('cond-lupus-eritematoso');
  });

  it('the onboarding conditions come once, each with its own color', () => {
    const { store, list } = setup();
    store.seedFromProfile(list(), ['Diabetes', 'asma']);
    store.seedFromProfile(list(), ['Diabetes', 'asma']);
    expect(list().map((c) => [c.name, c.color])).toEqual([
      ['Diabetes', 'peach'],
      ['Asma', 'butter'],
    ]);
    expect(nextColor(list())).toBe('mint');
  });

  it('adds a new one, finds one already there, and restores one taken out', () => {
    const { store, list } = setup();
    expect(store.add(list(), 'Asma', 'sky').result).toBe('added');
    expect(store.add(list(), 'asma', 'rose').result).toBe('exists');
    const { condition } = store.add(list(), 'Lupus', 'rose');
    // taken out (from Perfil, in G5), then added again
    const archived = { ...condition, archived: true };
    expect(store.add([...list().filter((c) => c.id !== condition.id), archived], 'Lupus', 'sand').result).toBe('restored');
  });

  it('a day with only another condition counts as logged and has no colour (RF-19)', () => {
    const day = withConditionValue(emptyDay('2026-12-03'), 'cond-diabetes', 'own-1', 4);
    expect(day.conditions).toEqual({ 'cond-diabetes': 'some' });
    expect(day.symptoms).toBeNull();
    expect(isLogged(day)).toBe(true);
    expect(dayLevel(day, new Set())).toBe('none');
    expect(daySummary(day, new Set()).spoken).toBe('3 de diciembre, solo otras enfermedades');
    expect(isLogged(withCondition(emptyDay('2026-12-03'), 'cond-asma', 'none'))).toBe(true);
  });
});
