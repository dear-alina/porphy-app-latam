// The year of the diagnosis or of a surgery: four digits, not before the person was born and not in the future.
// «No lo recuerdo» leaves the diagnosis year empty on purpose (RF-07: the year is optional).
export function isValidDiagnosisYear(typed: string, birthYear: number | null, currentYear: number): boolean {
  return yearProblem(typed, birthYear, currentYear) === null;
}

export type YearProblem = 'empty' | 'short' | 'future' | 'beforeBirth';

// What is wrong with a typed year, or null when it is fine (decision 21).
export function yearProblem(typed: string, birthYear: number | null, currentYear: number): YearProblem | null {
  const t = typed.trim();
  if (!t) return 'empty';
  if (!/^\d{4}$/.test(t)) return 'short';
  const year = Number(t);
  if (year > currentYear) return 'future';
  if (year < (birthYear ?? 1900)) return 'beforeBirth';
  return null;
}

// The error a year field shows: null when fine; `emptyText` when empty (null if an empty year is fine).
export function yearError(typed: string, ctx: { birthYear: number | null; currentYear: number; emptyText: string | null }): string | null {
  switch (yearProblem(typed, ctx.birthYear, ctx.currentYear)) {
    case null:
      return null;
    case 'empty':
      return ctx.emptyText;
    case 'short':
      return 'Escribe el año con 4 números.';
    case 'future':
      return `Ese año todavía no llega. Escribe ${ctx.currentYear} o antes.`;
    case 'beforeBirth':
      return `Escribe ${ctx.birthYear ?? 1900} o después: el año en que naciste.`;
  }
}
