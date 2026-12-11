import { isValidDiagnosisYear, yearError, yearProblem } from './diagnosis-year';

const ctx = { birthYear: 1988, currentYear: 2026, emptyText: 'Falta: el año' };

describe('the year of a diagnosis or a surgery (decision 21)', () => {
  it('tells each problem apart', () => {
    expect(yearProblem('', 1988, 2026)).toBe('empty');
    expect(yearProblem('20', 1988, 2026)).toBe('short');
    expect(yearProblem('2100', 1988, 2026)).toBe('future');
    expect(yearProblem('1975', 1988, 2026)).toBe('beforeBirth');
    expect(yearProblem('2015', 1988, 2026)).toBeNull();
    expect(yearProblem('2026', 1988, 2026)).toBeNull();
    expect(yearProblem('1988', 1988, 2026)).toBeNull();
  });

  it('says what is wrong in plain words', () => {
    expect(yearError('2100', ctx)).toBe('Ese año todavía no llega. Escribe 2026 o antes.');
    expect(yearError('1975', ctx)).toBe('Escribe 1988 o después: el año en que naciste.');
    expect(yearError('201', ctx)).toBe('Escribe el año con 4 números.');
    expect(yearError('', ctx)).toBe('Falta: el año');
    expect(yearError('', { ...ctx, emptyText: null })).toBeNull();
    expect(yearError('2015', ctx)).toBeNull();
  });

  it('without a birth date, 1900 is the earliest', () => {
    expect(yearError('1899', { ...ctx, birthYear: null })).toBe('Escribe 1900 o después: el año en que naciste.');
    expect(isValidDiagnosisYear('1900', null, 2026)).toBe(true);
  });
});
