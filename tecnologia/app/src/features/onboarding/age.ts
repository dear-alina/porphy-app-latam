// Accounts are for adults; the age of majority comes from the country profile (RF-06, ADR-007).
// Dates are local YYYY-MM-DD strings. Someone born on 29 February comes of age on 1 March in non-leap years.
export function ageOn(birthDate: string, today: string): number {
  const years = Number(today.slice(0, 4)) - Number(birthDate.slice(0, 4));
  return today.slice(5) >= birthDate.slice(5) ? years : years - 1;
}

export function isAdult(birthDate: string, today: string, adultAge: number): boolean {
  return ageOn(birthDate, today) >= adultAge;
}
