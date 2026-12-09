import { shortDayLabel } from '@/shared/domain/date-label';
import type { DailyEntry, LocalDate } from './daily-entry';
import type { SaveStatus } from './save-status';

export const MILESTONES = [15, 50, 100, 365] as const;

// How much of the day is answered, for the save button's ring (LOG-V2 `answered`): the question, the mood,
// each value, each mark, and whatever else the screen counts (`extra`: a lesion followed that day, the
// answers of other conditions). «Sin síntomas» and the mood already fill it.
export function answeredCount(day: DailyEntry, extra = 0): number {
  let n = extra;
  if (day.mood !== null) n += 1;
  if (day.symptoms !== null) n += 1;
  n += Object.values(day.values).filter((v) => v !== null && v !== undefined).length;
  n += [day.erVisit, day.hospitalStay, day.period].filter(Boolean).length;
  n += Object.keys(day.conditions).length;
  return n;
}

export function progressOf(day: DailyEntry, extra = 0): number {
  const target = day.symptoms === 'some' ? 4 : 2;
  return Math.min(1, answeredCount(day, extra) / target);
}

export type SaveButton = { label: string; disabled: boolean; action: 'save' | 'retry' | 'thanks' | 'none' };

// The button's words, as the prototype: «Guardar hoy» or «Guardar 20 nov»; «Actualizar hoy» with changes
// in a saved day; «Guardado · toca para actualizar» once saved; «Listo por hoy» after a lesion saved the
// day quietly and the thank-you is still due; «Intentar otra vez» when the server refused the day.
export function saveButton(args: {
  day: DailyEntry;
  date: LocalDate;
  today: LocalDate;
  status: SaveStatus;
  saved: boolean;
  thanksDue: boolean;
  extra?: number;
}): SaveButton {
  const { day, date, today, status, saved, thanksDue, extra = 0 } = args;
  const when = date === today ? 'hoy' : shortDayLabel(date, today);
  if (status === 'rejected') return { label: 'Intentar otra vez', disabled: false, action: 'retry' };
  const dirty = status === 'unsaved';
  if (saved && !dirty && thanksDue) return { label: `Listo por ${when === 'hoy' ? 'hoy' : 'ese día'}`, disabled: false, action: 'thanks' };
  if (saved && !dirty) return { label: 'Guardado · toca para actualizar', disabled: false, action: 'none' };
  return { label: `${saved ? 'Actualizar' : 'Guardar'} ${when}`, disabled: answeredCount(day, extra) === 0, action: 'save' };
}

// What the thank-you sheet says after saving: the days logged, and the badge reached or the next one.
export function rewardOf(after: number): { after: number; badge: number | null; next: number | null } {
  const badge = (MILESTONES as readonly number[]).includes(after) ? after : null;
  return { after, badge, next: MILESTONES.find((m) => m > after) ?? null };
}
