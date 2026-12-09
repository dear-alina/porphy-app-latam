// The year of the diagnosis: four digits, not before the person was born and not in the future.
// «No lo recuerdo» leaves it empty on purpose (RF-07: the year is optional).
export function isValidDiagnosisYear(typed: string, birthYear: number | null, currentYear: number): boolean {
  if (!/^\d{4}$/.test(typed)) return false;
  const year = Number(typed);
  return year <= currentYear && year >= (birthYear ?? 1900);
}
