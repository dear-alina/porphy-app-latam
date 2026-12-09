import { dayLevel } from './day-level';
import { daySummary } from './day-summary';
import { emptyDay, isLogged, markNoSymptoms, normalizeDay, withErOrHospital, withNote, withPeriod, withSymptoms, withValue } from './daily-entry';
import { saveStatus } from './save-status';

const D = '2026-12-03';
const LABELS = new Map([
  ['abdominal-pain', 'Dolor abdominal'],
  ['fatigue', 'Cansancio'],
  ['urine-color', 'Color de la orina'],
]);

describe('daily entry', () => {
  it('never infers "no symptoms": an empty day is not logged and has no colour (RF-19)', () => {
    expect(isLogged(emptyDay(D))).toBe(false);
    expect(dayLevel(emptyDay(D))).toBe('none');
  });

  it('keeps what was logged when the person marks "no symptoms", and gets it back on "yes"', () => {
    const day = markNoSymptoms(withValue(emptyDay(D), 'abdominal-pain', 4));
    expect(day.symptoms).toBe('none');
    expect(day.values['abdominal-pain']).toBe(4);
    expect(dayLevel(day)).toBe('clear');
    expect(dayLevel(withSymptoms(day, 'some'))).toBe('mid');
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
    [0, 'other'],
    [2, 'low'],
    [3, 'mid'],
    [5, 'mid'],
    [6, 'high'],
    [10, 'high'],
  ] as const)('pain %i gives level %s', (pain, level) => {
    expect(dayLevel(withValue(emptyDay(D), 'abdominal-pain', pain))).toBe(level);
  });

  it('a day without an answer has no level, even with the mood', () => {
    expect(dayLevel({ ...emptyDay(D), mood: 4 })).toBe('none');
  });

  it('only other symptoms reads as «Otros síntomas»', () => {
    expect(dayLevel(withValue(emptyDay(D), 'fatigue', true))).toBe('other');
  });

  it('the burn counts the same, whatever the type is today (RF-19)', () => {
    expect(dayLevel(withValue(emptyDay(D), 'burn-intensity', 3))).toBe('mid');
    const both = withValue(withValue(emptyDay(D), 'skin-pain', 2), 'abdominal-pain', 7);
    expect(dayLevel(both)).toBe('high');
  });

  it('ER and hospital do not change the colour, and are one at a time (RF-14)', () => {
    const day = withValue(emptyDay(D), 'abdominal-pain', 2);
    const er = withErOrHospital(day, true, false);
    expect(dayLevel(er)).toBe(dayLevel(day));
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
  it('says the pain and the mark, and the same for screen readers', () => {
    const day = withErOrHospital(withValue(emptyDay(D), 'abdominal-pain', 7), true, false);
    const s = daySummary(day, LABELS);
    expect(s.line).toBe('Dolor abdominal 7 de 10 · Emergencia');
    expect(s.spoken).toBe('3 de diciembre, dolor 7 de 10, emergencia');
  });

  it('names the other symptoms', () => {
    expect(daySummary(withValue(emptyDay(D), 'fatigue', true), LABELS).line).toBe('Cansancio');
    expect(daySummary(withValue(emptyDay(D), 'abdominal-pain', 0), LABELS).line).toBe('Otros síntomas');
  });

  it('says «Sin síntomas» only when she chose it', () => {
    expect(daySummary(markNoSymptoms(emptyDay(D)), LABELS).line).toBe('Sin síntomas');
    expect(daySummary({ ...emptyDay(D), mood: 3 }, LABELS).line).toBe('');
  });

  it('keeps the pain of a type she no longer has', () => {
    expect(daySummary(withValue(emptyDay(D), 'abdominal-pain', 7), new Map()).line).toBe('Dolor abdominal 7 de 10');
  });

  it('says the hospital', () => {
    const day = withErOrHospital(markNoSymptoms(emptyDay(D)), false, true);
    expect(daySummary(day, LABELS).line).toBe('Sin síntomas · Hospital');
  });
});
