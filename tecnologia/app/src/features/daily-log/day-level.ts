import type { DailyEntry } from './daily-entry';

export type DayLevel = 'none' | 'clear' | 'other' | 'low' | 'mid' | 'high';

// A symptom counts when something was noted: 1 to 10 on a scale, «Sí», or a colour or option chosen.
const isNoted = (value: unknown) =>
  typeof value === 'number' ? value >= 1 : typeof value === 'string' ? value !== '' : value === true;

// How many symptoms were noted that day. `symptomCodes` are the symptom fields of every type and her own
// symptoms, so a day keeps its colour after a type change; the light, the mood, the marks and the other
// conditions do not count (RF-19, spec «Color del día»).
export function symptomCount(day: DailyEntry, symptomCodes: ReadonlySet<string>): number {
  return Object.entries(day.values).filter(([code, value]) => symptomCodes.has(code) && isNoted(value)).length;
}

// Same calculation and legend in the eleven profiles (RF-19): «Pocos» 1–2, «Algunos» 3–4, «Muchos» 5 or more
// in red, «Otros síntomas» with «Sí, algunos» and none counted, «Sin síntomas» only when she chose it.
export function dayLevel(day: DailyEntry | null, symptomCodes: ReadonlySet<string>): DayLevel {
  if (!day || day.symptoms === null) return 'none';
  if (day.symptoms === 'none') return 'clear';
  const count = symptomCount(day, symptomCodes);
  return count === 0 ? 'other' : count <= 2 ? 'low' : count <= 4 ? 'mid' : 'high';
}
