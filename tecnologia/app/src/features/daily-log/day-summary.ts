import { dayMonthLabel } from '@/shared/domain/date-label';
import type { DailyEntry } from './daily-entry';
import { dayLevel, symptomCount, type DayLevel } from './day-level';

export type DaySummary = {
  readonly level: DayLevel;
  readonly er: boolean;
  readonly hospital: boolean;
  readonly line: string; // «3 síntomas · Emergencia»
  readonly spoken: string; // for screen readers: «3 de diciembre, 3 síntomas, emergencia»
};

const LEVEL_WORDS: Record<'none' | 'clear' | 'other', string> = {
  none: 'sin registrar',
  clear: 'sin síntomas',
  other: 'otros síntomas',
};

const capitalized = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

// The day in words, never by colour alone (RNF-19). `symptomCodes` are the fields that count (see dayLevel).
export function daySummary(day: DailyEntry | null, symptomCodes: ReadonlySet<string>): DaySummary {
  const level = dayLevel(day, symptomCodes);
  const er = !!day?.erVisit;
  const hospital = !!day?.hospitalStay;
  const mark = hospital ? 'Hospital' : er ? 'Emergencia' : null;
  const onlyOther = level === 'none' && day !== null && Object.keys(day.conditions).length > 0; // no colour (RF-19)
  let said: string;
  if (level === 'low' || level === 'mid' || level === 'high') {
    const count = symptomCount(day!, symptomCodes);
    said = count === 1 ? '1 síntoma' : `${count} síntomas`;
  } else said = onlyOther ? 'solo otras enfermedades' : LEVEL_WORDS[level];
  const line = [level === 'none' ? '' : capitalized(said), mark].filter(Boolean).join(' · ');
  const date = day ? dayMonthLabel(day.entryDate) : '';
  return { level, er, hospital, line, spoken: [date, said, mark?.toLowerCase()].filter(Boolean).join(', ') };
}

// The summary of a date with nothing saved.
export function emptySummary(date: string): DaySummary {
  return { level: 'none', er: false, hospital: false, line: '', spoken: `${dayMonthLabel(date)}, sin registrar` };
}
