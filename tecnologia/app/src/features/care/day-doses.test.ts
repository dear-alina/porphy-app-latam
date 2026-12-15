import { freeDoseBlock, freeDoseLimit, onePerTreatment } from './day-doses';
import type { Treatment } from './treatment';

const t = (kind: Treatment['kind'], route: Treatment['route']) => ({ kind, route });

describe('the limit of «Según necesidad» by route (decision 21)', () => {
  it.each<[string, Treatment['kind'], Treatment['route'], number, number]>([
    ['into the vein', 'medicine', 'intravenous', 240, 2],
    ['into the muscle', 'medicine', 'intramuscular', 240, 2],
    ['under the skin', 'medicine', 'subcutaneous', 240, 2],
    ['a procedure', 'procedure', 'intravenous', 0, 1],
    ['by mouth', 'medicine', 'oral', 60, 6],
    ['on the skin', 'other', 'topical', 60, 8],
    ['inhaled', 'medicine', 'inhaled', 15, 12],
    ['another route', 'medicine', 'other', 30, 8],
    ['«No sé»', 'medicine', null, 30, 8],
  ])('%s: %i minutes apart and %i a day', (_, kind, route, gapMinutes, perDay) => {
    expect(freeDoseLimit(t(kind, route))).toEqual({ gapMinutes, perDay });
  });

  it('says from when the next one can go, or that the day is full', () => {
    const injection = freeDoseLimit(t('medicine', 'intramuscular'));
    expect(freeDoseBlock(injection, [], '09:28')).toBeNull();
    expect(freeDoseBlock(injection, ['09:28'], '09:30')).toEqual({ reason: 'gap', from: '13:28' });
    expect(freeDoseBlock(injection, ['09:28'], '13:28')).toBeNull();
    expect(freeDoseBlock(injection, ['09:28', '14:00'], '20:00')).toEqual({ reason: 'day', count: 2 });
    expect(freeDoseBlock(injection, ['21:00'], '22:00')).toEqual({ reason: 'day', count: 1 }); // not before midnight
    expect(freeDoseBlock(freeDoseLimit(t('procedure', null)), ['08:00'], '20:00')).toEqual({ reason: 'day', count: 1 });
  });
});

it('the log keeps one row per treatment', () => {
  const q = (treatmentId: string, at: string, answered: string | null = null) => ({ treatmentId, at, answered });
  const list = [q('a', '08:00', 'Tomado'), q('a', '14:00'), q('a', '20:00'), q('b', '09:00', 'Tomado'), q('c', '22:00')];
  expect(onePerTreatment(list, '15:00')).toEqual([q('a', '14:00'), q('b', '09:00', 'Tomado'), q('c', '22:00')]);
  expect(onePerTreatment(list, '10:00')).toEqual([q('a', '08:00', 'Tomado'), q('b', '09:00', 'Tomado'), q('c', '22:00')]);
});
