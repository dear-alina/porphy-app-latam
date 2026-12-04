import { dayLevel } from './day-level';
import { emptyDay, isLogged, markNoSymptoms, withErOrHospital, withValue } from './daily-entry';
import { logLayout } from './log-layout';
import { saveStatus } from './save-status';
import { SYNTHETIC_FIELDS } from '@/platform/synthetic/content';
import { ALL_PROFILES } from '@/shared/domain/profile';

const D = '2026-10-22';

describe('daily entry', () => {
  it('never infers "no symptoms": an empty day is not logged and has no colour (RF-19)', () => {
    expect(isLogged(emptyDay(D))).toBe(false);
    expect(dayLevel(emptyDay(D), 'abdominal-pain')).toBe('none');
  });

  it('keeps what was logged when the person marks "no symptoms"', () => {
    const day = markNoSymptoms(withValue(emptyDay(D), 'fatigue', 4));
    expect(day.symptoms).toBe('none');
    expect(day.values.fatigue).toBe(4);
    expect(dayLevel(day, 'abdominal-pain')).toBe('clear');
  });

  it('does not mutate the previous day', () => {
    const before = emptyDay(D);
    withValue(before, 'fatigue', 3);
    expect(before.values).toEqual({});
  });

  it.each([
    [0, 'l0'],
    [2, 'l1'],
    [5, 'l2'],
    [6, 'l3'],
    [10, 'l3'],
  ] as const)('pain %i gives level %s', (pain, level) => {
    expect(dayLevel(withValue(emptyDay(D), 'abdominal-pain', pain), 'abdominal-pain')).toBe(level);
  });

  it('a day with only another field logged has no colour', () => {
    expect(dayLevel(withValue(emptyDay(D), 'fatigue', 7), 'abdominal-pain')).toBe('none');
  });

  it('ER and hospital marks do not change the colour (RF-14)', () => {
    const day = withValue(emptyDay(D), 'abdominal-pain', 2);
    expect(dayLevel(withErOrHospital(day, true, true), 'abdominal-pain')).toBe(dayLevel(day, 'abdominal-pain'));
  });

  it('tells saved on the phone apart from accepted by the server (RNF-14)', () => {
    const day = withValue(emptyDay(D), 'fatigue', 2);
    expect(saveStatus(null, null, false, false, true)).toBe('empty');
    expect(saveStatus(null, day, false, false, true)).toBe('unsaved');
    expect(saveStatus(day, null, true, false, true)).toBe('saved-on-phone');
    expect(saveStatus(day, null, false, false, true)).toBe('uploaded');
    expect(saveStatus(day, day, false, true, true)).toBe('rejected');
  });

  it('without the copy in the cloud a saved day is only on the phone, never "uploads" (EQ-02)', () => {
    const day = withValue(emptyDay(D), 'fatigue', 2);
    expect(saveStatus(day, null, true, false, false)).toBe('phone-only');
    expect(saveStatus(day, null, false, false, false)).toBe('phone-only');
    expect(saveStatus(null, null, false, false, false)).toBe('empty');
    expect(saveStatus(null, day, false, false, false)).toBe('unsaved');
  });
});

describe('log layout', () => {
  it.each(ALL_PROFILES)('%s has fields and a pain field from content, not code', (type) => {
    const layout = logLayout(type, SYNTHETIC_FIELDS[type], []);
    expect(layout.fields.length).toBeGreaterThan(0);
    expect(layout.painCode).not.toBeNull();
  });

  it('adds active own fields after the type fields and skips archived ones (RF-17)', () => {
    const layout = logLayout('EPP', SYNTHETIC_FIELDS.EPP, [
      { code: 'own-1', label: 'Picor', kind: 'scale', archived: false },
      { code: 'own-2', label: 'Viejo', kind: 'scale', archived: true },
    ]);
    expect(layout.fields.at(-1)?.code).toBe('own-1');
    expect(layout.fields.some((f) => f.code === 'own-2')).toBe(false);
  });
});
