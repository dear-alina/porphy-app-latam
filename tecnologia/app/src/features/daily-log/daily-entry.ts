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
  readonly notes: Readonly<Record<string, string>>; // a note per own field, for this day
  readonly conditions: Readonly<Record<string, 'none' | 'some'>>; // the answer for each other condition
};

// A day as stored, older or newer: what arrived with the full log may be missing.
export type StoredEntry = Omit<DailyEntry, 'period' | 'notes' | 'conditions'> & {
  period?: boolean;
  notes?: Record<string, string>;
  conditions?: Record<string, 'none' | 'some'>;
};

export function emptyDay(date: LocalDate): DailyEntry {
  return { entryDate: date, symptoms: null, values: {}, mood: null, erVisit: false, hospitalStay: false, period: false, notes: {}, conditions: {} };
}

// A day saved before `period`, `notes` or `conditions` existed still reads as a whole day.
export function normalizeDay(day: StoredEntry): DailyEntry {
  const { entryDate, symptoms, values, mood, erVisit, hospitalStay, period, notes, conditions } = day;
  return { entryDate, symptoms, values, mood, erVisit, hospitalStay, period: period ?? false, notes: notes ?? {}, conditions: conditions ?? {} };
}

// The answer for another condition: never the porphyria's question, never the day's colour (RF-19).
export function withCondition(day: DailyEntry, id: string, answer: 'none' | 'some'): DailyEntry {
  return { ...day, conditions: { ...day.conditions, [id]: answer } };
}

// A value of another condition's symptom answers that condition, not the porphyria.
export function withConditionValue(day: DailyEntry, conditionId: string, code: string, value: FieldValue | null): DailyEntry {
  const values = { ...day.values };
  if (value === null) delete values[code];
  else values[code] = value;
  return { ...day, values, conditions: value === null ? day.conditions : { ...day.conditions, [conditionId]: 'some' } };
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

// «Nota de hoy (opcional)» of an own field; an empty note is no note.
export function withNote(day: DailyEntry, code: string, note: string): DailyEntry {
  const notes = { ...day.notes };
  if (note.trim() === '') delete notes[code];
  else notes[code] = note;
  return { ...day, notes };
}

// Saving a lesion or its follow-up counts the day as logged; with no answer yet it reads «Otros síntomas».
// Nothing else of the day changes.
export function withLesionActivity(day: DailyEntry): DailyEntry {
  return day.symptoms === null ? { ...day, symptoms: 'some' } : day;
}

export function withPeriod(day: DailyEntry, period: boolean): DailyEntry {
  return { ...day, period };
}

// A day counts as logged once the person answered; the total only goes down on delete (RF-12).
// An answer for another condition counts too, without giving the day a colour.
export function isLogged(day: DailyEntry): boolean {
  return day.symptoms !== null || Object.keys(day.conditions).length > 0;
}
