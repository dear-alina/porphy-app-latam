import type { DailyEntry } from './daily-entry';

export type DayLevel = 'none' | 'clear' | 'l0' | 'l1' | 'l2' | 'l3';

// Same calculation and legend in all nine types (RF-19): 0, 1–2, 3–5 and 6–10, shown in red.
export function dayLevel(day: DailyEntry | null, painCode: string | null): DayLevel {
  if (!day || day.symptoms === null) return 'none';
  if (day.symptoms === 'none') return 'clear';
  const pain = painCode ? day.values[painCode] : undefined;
  if (typeof pain !== 'number') return 'none'; // only another condition logged: no colour or number
  return pain <= 0 ? 'l0' : pain <= 2 ? 'l1' : pain <= 5 ? 'l2' : 'l3';
}
