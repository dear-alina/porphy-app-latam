import { addDays, daysBetween, monthLabel, parseLocalDate, shortDayLabel, toLocalDate, weekdayInitial, weekdayName } from '@/shared/domain/date-label';
import type { LocalDate } from './daily-entry';

export const WEEK_PAGES = 53; // a year of 7-day pages that end today
export const MONTHS_BACK = 11;

export type CalendarDay = { readonly date: LocalDate; readonly day: number; readonly initial: string; readonly future: boolean; readonly today: boolean };

const dayOf = (date: LocalDate, today: LocalDate): CalendarDay => ({
  date,
  day: parseLocalDate(date).getDate(),
  initial: weekdayInitial(date),
  future: date > today,
  today: date === today,
});

// The page of the week strip a date is on: 0 is the oldest, WEEK_PAGES − 1 ends today.
export function pageOf(date: LocalDate, today: LocalDate): number {
  const back = Math.floor(daysBetween(date, today) / 7);
  return Math.max(0, Math.min(WEEK_PAGES - 1, WEEK_PAGES - 1 - back));
}

// The seven days of a page, oldest first.
export function daysOfPage(page: number, today: LocalDate): CalendarDay[] {
  const last = addDays(today, -(WEEK_PAGES - 1 - page) * 7);
  return Array.from({ length: 7 }, (_, i) => dayOf(addDays(last, i - 6), today));
}

// How many months a date is from today's month (0 this month, −1 the one before).
export function monthOffsetOf(date: LocalDate, today: LocalDate): number {
  const at = parseLocalDate(date);
  const now = parseLocalDate(today);
  return Math.max(-MONTHS_BACK, (at.getFullYear() - now.getFullYear()) * 12 + at.getMonth() - now.getMonth());
}

// A month as weeks from Sunday to Saturday, as the prototype; null fills the days of other months.
export function monthOf(offset: number, today: LocalDate): { title: string; weeks: (CalendarDay | null)[][] } {
  const now = parseLocalDate(today);
  const first = new Date(now.getFullYear(), now.getMonth() + offset, 1, 12);
  const daysIn = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const cells: (CalendarDay | null)[] = Array.from({ length: first.getDay() }, () => null);
  for (let n = 1; n <= daysIn; n += 1) cells.push(dayOf(toLocalDate(new Date(first.getFullYear(), first.getMonth(), n, 12)), today));
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks: (CalendarDay | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return { title: monthLabel(first.getFullYear(), first.getMonth()), weeks };
}

// What goes over the log, as the prototype: «viernes · 4 dic» and «Hoy»; «jueves · 3 dic» and «Ayer»; for any other
// day, the weekday and «2 dic». The screen writes the first line in capitals.
export function dayHeading(date: LocalDate, today: LocalDate): { eyebrow: string; title: string } {
  const near = date === today ? 'Hoy' : date === addDays(today, -1) ? 'Ayer' : null;
  const weekday = weekdayName(date);
  if (near) return { eyebrow: `${weekday} · ${shortDayLabel(date)}`, title: near };
  return { eyebrow: weekday, title: shortDayLabel(date, today) };
}
