import { addDays, dayMonthLabel, daysBetween, longDayLabel, monthLabel, todayLabel, weekdayInitial } from './date-label';
import { urineIndex, urineShade } from './urine';

describe('date labels', () => {
  it('writes the days of the log in Spanish', () => {
    expect(longDayLabel('2026-12-04')).toBe('Viernes 4 de diciembre');
    expect(longDayLabel('2026-12-03')).toBe('Jueves 3 de diciembre');
    expect(dayMonthLabel('2026-12-03')).toBe('3 de diciembre');
    expect(weekdayInitial('2026-12-04')).toBe('V');
    expect(monthLabel(2026, 10)).toBe('Noviembre de 2026');
  });

  it('keeps the home date', () => {
    expect(todayLabel(new Date(2026, 11, 4, 9))).toBe('viernes, 4 de diciembre');
  });

  it('adds days across months and years', () => {
    expect(addDays('2026-12-04', -6)).toBe('2026-11-28');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(daysBetween('2026-11-28', '2026-12-04')).toBe(6);
  });
});

describe('urine color', () => {
  it('names every shade in words', () => {
    expect(urineShade(9)?.name).toBe('Ámbar oscuro · medio');
    expect(urineShade(0)?.name).toBe('Amarillo claro · claro');
    expect(urineShade(19)?.name).toBe('Vino · muy intenso');
    expect(urineIndex(2, 1)).toBe(9);
    expect(urineShade(20)).toBeNull();
  });
});
