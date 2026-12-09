import { dayHeading, daysOfPage, pageOf, WEEK_PAGES } from './calendar';

const TODAY = '2026-12-04'; // viernes

describe('calendar', () => {
  it('heads today and yesterday with the date, and other days with the weekday', () => {
    expect(dayHeading(TODAY, TODAY)).toEqual({ eyebrow: 'viernes · 4 dic', title: 'Hoy' });
    expect(dayHeading('2026-12-03', TODAY)).toEqual({ eyebrow: 'jueves · 3 dic', title: 'Ayer' });
    expect(dayHeading('2026-12-02', TODAY)).toEqual({ eyebrow: 'miércoles', title: '2 dic' });
    expect(dayHeading('2025-12-20', TODAY)).toEqual({ eyebrow: 'sábado', title: '20 dic 2025' });
  });

  it('ends the last page today', () => {
    const last = daysOfPage(WEEK_PAGES - 1, TODAY);
    expect(last.map((d) => d.date)).toEqual(['2026-11-28', '2026-11-29', '2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03', TODAY]);
    expect(pageOf('2026-11-27', TODAY)).toBe(WEEK_PAGES - 2);
  });
});
