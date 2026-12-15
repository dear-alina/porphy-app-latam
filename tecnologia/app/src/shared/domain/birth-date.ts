// The birth date is typed in three boxes, «Día», «Mes» and «Año» (decision 17 of v1-resto-de-pantallas), and kept
// as one string D/M/AAAA while the person types. The day and the month may have one or two digits.

export type BirthDateParts = { day: string; month: string; year: string };

const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

export function splitBirthDate(typed: string): BirthDateParts {
  const [day = '', month = '', year = ''] = typed.split('/');
  return { day, month, year };
}

// Each box keeps only its digits: 2 for the day and the month, 4 for the year. All empty gives ''.
export function joinBirthDate({ day, month, year }: BirthDateParts): string {
  const d = day.replace(/\D/g, '').slice(0, 2);
  const m = month.replace(/\D/g, '').slice(0, 2);
  const y = year.replace(/\D/g, '').slice(0, 4);
  return d || m || y ? `${d}/${m}/${y}` : '';
}

type Checked = { iso: string } | { problem: 'empty' | 'incomplete' | 'nonexistent' | 'future' };

function check(typed: string, today: string): Checked {
  const { day, month, year } = splitBirthDate(typed.trim());
  if (!day && !month && !year) return { problem: 'empty' };
  if (!/^\d{1,2}$/.test(day) || !/^\d{1,2}$/.test(month) || !/^\d{4}$/.test(year)) return { problem: 'incomplete' };
  const d = Number(day);
  const m = Number(month);
  const y = Number(year);
  if (y < 1900 || m < 1 || m > 12 || d < 1 || d > new Date(Date.UTC(y, m, 0)).getUTCDate()) return { problem: 'nonexistent' };
  const iso = `${year}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  return iso > today ? { problem: 'future' } : { iso };
}

// The local date YYYY-MM-DD, or null when it is empty, incomplete, does not exist (31/02) or is in the future.
export function parseBirthDate(typed: string, today: string): string | null {
  const result = check(typed, today);
  return 'iso' in result ? result.iso : null;
}

// What is wrong with a complete date, said in the field: «Esa fecha no existe.» (spec `appearance`). A date still
// being typed has no error yet; the minimum age is another rule.
export function birthDateError(typed: string, today: string): string | null {
  const result = check(typed, today);
  if ('iso' in result) return null;
  if (result.problem === 'nonexistent') return 'Esa fecha no existe.';
  if (result.problem === 'future') return 'Esa fecha todavía no llega.';
  return null;
}

// The date in words, with the Spanish months whatever the phone's language: «14 de marzo de 1996».
export function birthDateWords(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} de ${MONTHS[m - 1]} de ${y}`;
}

// A saved date (YYYY-MM-DD) as the boxes show it: 14/03/1996.
export function typedBirthDate(iso: string): string {
  const [y, m, d] = iso.split('-');
  return y && m && d ? `${d}/${m}/${y}` : '';
}

// Cleans what the boxes send (D/M/AAAA keeps its digits per box), or a date typed all at once: 01011990 → 01/01/1990.
export function formatBirthDateInput(raw: string): string {
  if (raw.includes('/')) return joinBirthDate(splitBirthDate(raw));
  const digits = raw.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}
