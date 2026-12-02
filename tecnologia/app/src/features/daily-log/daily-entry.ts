export type LocalDate = string; // YYYY-MM-DD, in the phone's time zone
export type FieldValue = number | boolean | string;

export type DailyEntry = {
  readonly entryDate: LocalDate;
  readonly symptoms: 'none' | 'some' | null; // null: not answered yet
  readonly values: Readonly<Record<string, FieldValue>>;
  readonly mood: number | null;
  readonly erVisit: boolean;
  readonly hospitalStay: boolean;
};

export function emptyDay(date: LocalDate): DailyEntry {
  return { entryDate: date, symptoms: null, values: {}, mood: null, erVisit: false, hospitalStay: false };
}

export function withValue(day: DailyEntry, code: string, value: FieldValue | null): DailyEntry {
  const values = { ...day.values };
  if (value === null) delete values[code];
  else values[code] = value;
  return { ...day, values, symptoms: 'some' };
}

export function withMood(day: DailyEntry, mood: number | null): DailyEntry {
  return { ...day, mood };
}

// "No symptoms" exists only when the person marks it; no day is ever inferred that way (RF-19).
// What was already logged is kept, in case they change their mind.
export function markNoSymptoms(day: DailyEntry): DailyEntry {
  return { ...day, symptoms: 'none' };
}

// ER and hospital are separate marks: they do not change the day's colour (RF-14).
export function withErOrHospital(day: DailyEntry, er: boolean, hospital: boolean): DailyEntry {
  return { ...day, erVisit: er, hospitalStay: hospital };
}

// A day counts as logged once the person answered; the total only goes down on delete (RF-12).
export function isLogged(day: DailyEntry): boolean {
  return day.symptoms !== null;
}
