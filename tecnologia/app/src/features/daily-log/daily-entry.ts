export type LocalDate = string; // YYYY-MM-DD, in the phone's time zone
export type FieldValue = number | boolean | string;

export type DailyEntry = {
  readonly entryDate: LocalDate;
  readonly symptoms: 'none' | 'some' | null; // null: not answered yet
  readonly values: Readonly<Record<string, FieldValue>>;
  readonly mood: number | null; // 1 «Muy mal» … 5 «Muy bien»
  readonly erVisit: boolean;
  readonly hospitalStay: boolean;
  readonly period: boolean;
};

export function emptyDay(date: LocalDate): DailyEntry {
  return { entryDate: date, symptoms: null, values: {}, mood: null, erVisit: false, hospitalStay: false, period: false };
}

// A day saved before `period` existed still reads as a whole day.
export function normalizeDay(day: Omit<DailyEntry, 'period'> & { period?: boolean }): DailyEntry {
  const { entryDate, symptoms, values, mood, erVisit, hospitalStay, period } = day;
  return { entryDate, symptoms, values, mood, erVisit, hospitalStay, period: period ?? false };
}

// A value in a symptom field counts as «Sí, algunos» (RF-19); the light and the mood do not answer the question.
export function withValue(day: DailyEntry, code: string, value: FieldValue | null, countsAsSymptom = true): DailyEntry {
  const values = { ...day.values };
  if (value === null) delete values[code];
  else values[code] = value;
  return { ...day, values, symptoms: countsAsSymptom && value !== null ? 'some' : day.symptoms };
}

export function withMood(day: DailyEntry, mood: number | null): DailyEntry {
  return { ...day, mood };
}

// «Sin síntomas» exists only when the person chooses it; no day is ever inferred that way (RF-19).
// What was already logged is kept, hidden, in case they change their mind.
export function withSymptoms(day: DailyEntry, symptoms: 'none' | 'some'): DailyEntry {
  return { ...day, symptoms };
}

export function markNoSymptoms(day: DailyEntry): DailyEntry {
  return withSymptoms(day, 'none');
}

// ER and hospital are separate marks, one at a time: a hospital stay is not also an ER visit. Neither
// changes the day's colour nor answers the symptoms question (RF-14).
export function withErOrHospital(day: DailyEntry, er: boolean, hospital: boolean): DailyEntry {
  return { ...day, erVisit: er && !hospital, hospitalStay: hospital };
}

export function withPeriod(day: DailyEntry, period: boolean): DailyEntry {
  return { ...day, period };
}

// A day counts as logged once the person answered; the total only goes down on delete (RF-12).
export function isLogged(day: DailyEntry): boolean {
  return day.symptoms !== null;
}
