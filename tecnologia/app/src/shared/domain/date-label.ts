// Dates in Spanish, written out without Intl, which not every Android has in Spanish. A local date is
// YYYY-MM-DD in the phone's time zone.
const DAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const INITIALS = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// Noon, so that adding days never trips on a daylight saving change.
export function parseLocalDate(date: string): Date {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(y, m - 1, d, 12);
}

export function toLocalDate(at: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${at.getFullYear()}-${pad(at.getMonth() + 1)}-${pad(at.getDate())}`;
}

export function addDays(date: string, days: number): string {
  const at = parseLocalDate(date);
  at.setDate(at.getDate() + days);
  return toLocalDate(at);
}

// Whole days from `from` to `to` (positive when `to` is later).
export function daysBetween(from: string, to: string): number {
  return Math.round((parseLocalDate(to).getTime() - parseLocalDate(from).getTime()) / 86_400_000);
}

// «viernes, 4 de diciembre», the date on the home.
export function todayLabel(now: Date): string {
  return `${DAYS[now.getDay()]}, ${now.getDate()} de ${MONTHS[now.getMonth()]}`;
}

// «Miércoles 3 de diciembre», the title of a day in the log.
export function longDayLabel(date: string): string {
  const at = parseLocalDate(date);
  return `${capital(DAYS[at.getDay()])} ${at.getDate()} de ${MONTHS[at.getMonth()]}`;
}

// «3 de diciembre».
export function dayMonthLabel(date: string): string {
  const at = parseLocalDate(date);
  return `${at.getDate()} de ${MONTHS[at.getMonth()]}`;
}

// «Diciembre de 2026», the title of the month sheet.
export function monthLabel(year: number, month: number): string {
  return `${capital(MONTHS[month])} de ${year}`;
}

const SHORT_MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sept', 'oct', 'nov', 'dic'];

// «viernes».
export function weekdayName(date: string): string {
  return DAYS[parseLocalDate(date).getDay()];
}

// «20 nov», with the year when it is not `thisYearOf`'s («20 nov 2025»): a day's title in the log.
export function shortDayLabel(date: string, thisYearOf?: string): string {
  const at = parseLocalDate(date);
  const year = thisYearOf && parseLocalDate(thisYearOf).getFullYear() !== at.getFullYear() ? ` ${at.getFullYear()}` : '';
  return `${at.getDate()} ${SHORT_MONTHS[at.getMonth()]}${year}`;
}

// «V» for viernes: the day's initial on the week strip.
export function weekdayInitial(date: string): string {
  return INITIALS[parseLocalDate(date).getDay()];
}

export const WEEKDAY_INITIALS: readonly string[] = INITIALS;
