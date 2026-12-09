import { dayMonthLabel } from '@/shared/domain/date-label';
import type { DailyEntry } from './daily-entry';
import { dayLevel, dayPain, PAIN_CODES, type DayLevel } from './day-level';

export type DaySummary = {
  readonly level: DayLevel;
  readonly er: boolean;
  readonly hospital: boolean;
  readonly line: string; // under the strip: «Dolor abdominal 7 de 10 · Urgencias»
  readonly spoken: string; // for screen readers: «3 de diciembre, dolor 7 de 10, urgencias»
};

const PAIN_LABELS: Record<string, string> = {
  'abdominal-pain': 'Dolor abdominal',
  'burn-intensity': 'Intensidad del ardor',
  'skin-pain': 'Dolor en la piel',
};

const SPOKEN_LEVEL: Record<DayLevel, string> = {
  none: 'sin registrar',
  clear: 'sin síntomas',
  other: 'otros síntomas',
  low: '',
  mid: '',
  high: '',
};

const isNoted = (v: unknown) => v !== undefined && v !== null && v !== false && v !== 0 && v !== '';

// The day in words, never by colour alone (RNF-19). `symptomLabels` names the symptom fields, the type's and
// her own, so «Otros síntomas» can say which ones; light and mood are not symptoms.
export function daySummary(day: DailyEntry | null, symptomLabels: ReadonlyMap<string, string>): DaySummary {
  const level = dayLevel(day);
  const er = !!day?.erVisit;
  const hospital = !!day?.hospitalStay;
  const mark = hospital ? 'Hospital' : er ? 'Urgencias' : null;
  const pain = day ? dayPain(day) : null;
  let what = '';
  if (level === 'clear') what = 'Sin síntomas';
  else if (level === 'low' || level === 'mid' || level === 'high') what = `${PAIN_LABELS[pain!.code]} ${pain!.value} de 10`;
  else if (level === 'other' && day) {
    const names = Object.entries(day.values)
      .filter(([code, v]) => !PAIN_CODES.includes(code) && symptomLabels.has(code) && isNoted(v))
      .map(([code]) => symptomLabels.get(code)!);
    what = names.length === 0 ? 'Otros síntomas' : names.slice(0, 3).join(', ') + (names.length > 3 ? '…' : '');
  }
  const line = [what, mark].filter(Boolean).join(' · ');
  const onlyOther = level === 'none' && day !== null && Object.keys(day.conditions).length > 0; // no colour (RF-19)
  const said = level === 'low' || level === 'mid' || level === 'high' ? `dolor ${pain!.value} de 10` : onlyOther ? 'solo otras enfermedades' : SPOKEN_LEVEL[level];
  const date = day ? dayMonthLabel(day.entryDate) : '';
  return { level, er, hospital, line, spoken: [date, said, mark?.toLowerCase()].filter(Boolean).join(', ') };
}

// The summary of a date with nothing saved.
export function emptySummary(date: string): DaySummary {
  return { level: 'none', er: false, hospital: false, line: '', spoken: `${dayMonthLabel(date)}, sin registrar` };
}
