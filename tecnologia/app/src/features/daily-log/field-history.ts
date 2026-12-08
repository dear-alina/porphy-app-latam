import type { DailyEntry, FieldValue, LocalDate } from './daily-entry';

export type HistoryEntry = { readonly date: LocalDate; readonly value: FieldValue };

// A field's history (RF-18): the days it was logged, newest first. Days without a value are left out.
export function fieldHistory(days: readonly DailyEntry[], code: string): HistoryEntry[] {
  return days
    .filter((d) => d.values[code] !== undefined)
    .map((d) => ({ date: d.entryDate, value: d.values[code] }))
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}
