import type { DailyEntry } from './daily-entry';

export type DayLevel = 'none' | 'clear' | 'other' | 'low' | 'mid' | 'high';

// The three fields that give a day its colour, whatever the person's type is today: after a type change,
// the days logged before keep their colour (RF-19, spec «Color del día»).
export const PAIN_CODES: readonly string[] = ['abdominal-pain', 'burn-intensity', 'skin-pain'];

// The highest pain logged that day, and in which field. null: no pain field has a number.
export function dayPain(day: DailyEntry): { code: string; value: number } | null {
  let best: { code: string; value: number } | null = null;
  for (const code of PAIN_CODES) {
    const value = day.values[code];
    if (typeof value === 'number' && (!best || value > best.value)) best = { code, value };
  }
  return best;
}

// Same calculation and legend in the eleven profiles (RF-19): «Bajo» 1–2, «Medio» 3–5, «Alto» 6–10 in red,
// «Otros síntomas» with symptoms and no pain (or 0), «Sin síntomas» only when she chose it.
export function dayLevel(day: DailyEntry | null): DayLevel {
  if (!day || day.symptoms === null) return 'none';
  if (day.symptoms === 'none') return 'clear';
  const pain = dayPain(day)?.value ?? 0;
  return pain <= 0 ? 'other' : pain <= 2 ? 'low' : pain <= 5 ? 'mid' : 'high';
}
