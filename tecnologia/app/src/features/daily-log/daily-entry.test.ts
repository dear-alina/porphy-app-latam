import { dayLevel } from './day-level';
import { daySummary } from './day-summary';
import { emptyDay, isLogged, markNoSymptoms, normalizeDay, withErOrHospital, withNote, withPeriod, withSymptoms, withValue } from './daily-entry';
import { saveStatus } from './save-status';

const D = '2026-12-03';
// The symptom fields of every type and one of her own (the light and the mood are not symptoms).
const CODES: ReadonlySet<string> = new Set([
  'abdominal-pain', 'urine-color', 'fatigue', 'headache', 'burn-intensity', 'warning-signs', 'itch', 'skin-pain', 'own-dizzy',
]);
const many = (day: ReturnType<typeof emptyDay>, entries: [string, number | boolean | string][]) =>
  entries.reduce((d, [code, v]) => withValue(d, code, v), day);

describe('daily entry', () => {
  it('never infers "no symptoms": an empty day is not logged and has no colour (RF-19)', () => {
    expect(isLogged(emptyDay(D))).toBe(false);
    expect(dayLevel(emptyDay(D), CODES)).toBe('none');
  });

  it('keeps what was logged when the person marks "no symptoms", and gets it back on "yes"', () => {
    const day = markNoSymptoms(withValue(emptyDay(D), 'abdominal-pain', 4));
    expect(day.symptoms).toBe('none');
    expect(day.values['abdominal-pain']).toBe(4);
    expect(dayLevel(day, CODES)).toBe('clear');
    expect(dayLevel(withSymptoms(day, 'some'), CODES)).toBe('low');
  });

  it('a symptom value answers «Sí, algunos»; the light and the mood do not', () => {
    expect(withValue(emptyDay(D), 'fatigue', true).symptoms).toBe('some');
    expect(withValue(emptyDay(D), 'light-minutes', 30, false).symptoms).toBeNull();
  });

  it('does not mutate the previous day', () => {
    const before = emptyDay(D);
    withValue(before, 'fatigue', true);
    expect(before.values).toEqual({});
  });

  it.each([
    [1, 'low'],
    [2, 'low'],
    [3, 'mid'],
    [4, 'mid'],
    [5, 'high'],
    [8, 'high'],
  ] as const)('%i symptoms give level %s', (n, level) => {
    const codes = [...CODES].slice(0, n);
    expect(dayLevel(many(emptyDay(D), codes.map((c) => [c, true])), CODES)).toBe(level);
  });

  it('«Muchos síntomas»: five symptoms of every kind, one of them hers, in red', () => {
    const day = many(emptyDay(D), [['abdominal-pain', 7], ['urine-color', 9], ['fatigue', true], ['headache', 4], ['own-dizzy', true]]);
    expect(dayLevel(day, CODES)).toBe('high');
  });

  it('a day without an answer has no level, even with the mood', () => {
    expect(dayLevel({ ...emptyDay(D), mood: 4 }, CODES)).toBe('none');
  });

  it('a scale in 0 does not count: «Otros síntomas»', () => {
    expect(dayLevel(withValue(emptyDay(D), 'abdominal-pain', 0), CODES)).toBe('other');
  });

  it('same count in EPP, and the light does not count (RF-19)', () => {
    const day = many(emptyDay(D), [['burn-intensity', 3], ['warning-signs', 'lt5'], ['itch', true]]);
    expect(dayLevel(withValue(day, 'light-minutes', 30, false), CODES)).toBe('mid');
  });

  it('ER and hospital do not change the colour, and are one at a time (RF-14)', () => {
    const day = withValue(emptyDay(D), 'abdominal-pain', 2);
    const er = withErOrHospital(day, true, false);
    expect(dayLevel(er, CODES)).toBe(dayLevel(day, CODES));
    const hospital = withErOrHospital(er, false, true);
    expect(hospital.erVisit).toBe(false);
    expect(hospital.hospitalStay).toBe(true);
    expect(withErOrHospital(day, true, false).symptoms).toBe('some');
    expect(withErOrHospital(emptyDay(D), true, false).symptoms).toBeNull();
  });

  it('marks the period, and reads days saved before it as without', () => {
    expect(withPeriod(emptyDay(D), true).period).toBe(true);
    const { period: _, ...old } = emptyDay(D);
    expect(normalizeDay(old).period).toBe(false);
  });

  it('keeps a note per field, and reads days saved before notes as without', () => {
    const day = withNote(emptyDay(D), 'own-1', 'Empezó después del almuerzo');
    expect(day.notes).toEqual({ 'own-1': 'Empezó después del almuerzo' });
    expect(withNote(day, 'own-1', '  ').notes).toEqual({});
    const { notes: _, ...old } = emptyDay(D);
    expect(normalizeDay(old).notes).toEqual({});
  });

  it('tells saved on the phone apart from accepted by the server (RNF-14)', () => {
    const day = withValue(emptyDay(D), 'fatigue', true);
    expect(saveStatus(null, null, false, false, true)).toBe('empty');
    expect(saveStatus(null, day, false, false, true)).toBe('unsaved');
    expect(saveStatus(day, null, true, false, true)).toBe('saved-on-phone');
    expect(saveStatus(day, null, false, false, true)).toBe('uploaded');
    expect(saveStatus(day, day, false, true, true)).toBe('rejected');
  });

  it('without the copy in the cloud a saved day is only on the phone, never "uploads" (EQ-02)', () => {
    const day = withValue(emptyDay(D), 'fatigue', true);
    expect(saveStatus(day, null, true, false, false)).toBe('phone-only');
    expect(saveStatus(day, null, false, false, false)).toBe('phone-only');
    expect(saveStatus(null, null, false, false, false)).toBe('empty');
    expect(saveStatus(null, day, false, false, false)).toBe('unsaved');
  });
});

describe('day summary', () => {
  it('says how many symptoms and the mark, and the same for screen readers', () => {
    const day = withErOrHospital(many(emptyDay(D), [['abdominal-pain', 7], ['fatigue', true], ['headache', 2]]), true, false);
    const s = daySummary(day, CODES);
    expect(s.line).toBe('3 síntomas · Emergencia');
    expect(s.spoken).toBe('3 de diciembre, 3 síntomas, emergencia');
  });

  it('says one symptom, and «Otros síntomas» when none counts', () => {
    expect(daySummary(withValue(emptyDay(D), 'fatigue', true), CODES).spoken).toBe('3 de diciembre, 1 síntoma');
    expect(daySummary(withValue(emptyDay(D), 'abdominal-pain', 0), CODES).line).toBe('Otros síntomas');
  });

  it('says «Sin síntomas» only when she chose it', () => {
    expect(daySummary(markNoSymptoms(emptyDay(D)), CODES).line).toBe('Sin síntomas');
    expect(daySummary({ ...emptyDay(D), mood: 3 }, CODES).line).toBe('');
  });

  it('after a type change, AIP to EPP, the day keeps its count', () => {
    const day = many(emptyDay(D), [['abdominal-pain', 7], ['fatigue', true]]);
    expect(dayLevel(day, CODES)).toBe('low');
    expect(daySummary(day, CODES).spoken).toBe('3 de diciembre, 2 síntomas');
  });

  it('says the hospital', () => {
    const day = withErOrHospital(markNoSymptoms(emptyDay(D)), false, true);
    expect(daySummary(day, CODES).line).toBe('Sin síntomas · Hospital');
  });
});
