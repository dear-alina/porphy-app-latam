import { emptyDay, withErOrHospital, withMood, withSymptoms, withValue } from './daily-entry';
import { answeredCount, progressOf, rewardOf, saveButton } from './save-progress';

const TODAY = '2026-12-04';
const base = { date: TODAY, today: TODAY, saved: false, thanksDue: false } as const;

describe('save progress', () => {
  it('fills the ring with 4 answers on a day with symptoms and 2 without', () => {
    const some = withValue(withMood(emptyDay(TODAY), 4), 'abdominal-pain', 5);
    expect(answeredCount(some)).toBe(3); // mood, the question (by the value) and the value
    expect(progressOf(some)).toBe(0.75);
    expect(progressOf(withMood(withSymptoms(emptyDay(TODAY), 'none'), 3))).toBe(1);
    expect(answeredCount(withErOrHospital(emptyDay(TODAY), true, false))).toBe(1);
  });

  it('says what the button does', () => {
    expect(saveButton({ ...base, day: emptyDay(TODAY), status: 'empty' })).toEqual({ label: 'Guardar hoy', disabled: true, action: 'save' });
    expect(saveButton({ ...base, day: withMood(emptyDay('2026-12-02'), 2), date: '2026-12-02', status: 'unsaved' }).label).toBe('Guardar 2 dic');
    expect(saveButton({ ...base, day: withMood(emptyDay(TODAY), 2), saved: true, status: 'unsaved' }).label).toBe('Actualizar hoy');
    expect(saveButton({ ...base, day: withMood(emptyDay(TODAY), 2), saved: true, status: 'uploaded' }).label).toBe('Guardado · toca para actualizar');
    expect(saveButton({ ...base, day: withMood(emptyDay(TODAY), 2), saved: true, thanksDue: true, status: 'uploaded' }).label).toBe('Listo por hoy');
    expect(saveButton({ ...base, day: emptyDay(TODAY), status: 'rejected' }).label).toBe('Intentar otra vez');
  });

  it('gives the badge reached or the next one', () => {
    expect(rewardOf(12)).toEqual({ after: 12, badge: null, next: 15 });
    expect(rewardOf(15)).toEqual({ after: 15, badge: 15, next: 50 });
    expect(rewardOf(400)).toEqual({ after: 400, badge: null, next: null });
  });
});
