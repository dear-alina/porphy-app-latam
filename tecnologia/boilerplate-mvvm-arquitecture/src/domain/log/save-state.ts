import type { DailyEntry } from './daily-entry';

export type SaveState = 'empty' | 'unsaved' | 'saved';

export function saveState(saved: DailyEntry | null, draft: DailyEntry): SaveState {
  if (!saved) return draft.symptoms === null && draft.mood === null ? 'empty' : 'unsaved';
  return sameDay(saved, draft) ? 'saved' : 'unsaved';
}

function sameDay(a: DailyEntry, b: DailyEntry): boolean {
  const keys = new Set([...Object.keys(a.values), ...Object.keys(b.values)]);
  for (const k of keys) if (a.values[k] !== b.values[k]) return false;
  return a.symptoms === b.symptoms && a.mood === b.mood && a.erVisit === b.erVisit && a.hospitalStay === b.hospitalStay;
}
