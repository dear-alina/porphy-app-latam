import { birthDateError, parseBirthDate, typedBirthDate } from '@/shared/domain/birth-date';
import { parseTime } from '@/shared/domain/clock-time';
import type { DoseUnit, EveryUnit, Route, Schedule, Treatment, TreatmentInput, TreatmentKind, TreatmentStatus } from './treatment';
import { shownTime } from './treatment';

// «Añadir tratamiento» as it is being filled in (the prototype's sheet), and the rule that turns it into a treatment.
export type When = 'regular' | 'as-needed' | 'ongoing';
export type Plan = 'times' | 'every' | 'days' | 'course';

export type TreatmentDraft = {
  readonly name: string;
  readonly forCondition: string | null;
  readonly when: When | null;
  readonly plan: Plan;
  readonly times: readonly string[]; // as typed
  readonly every: string;
  readonly everyUnit: EveryUnit;
  readonly lastDate: string; // D/M/AAAA, as the date boxes keep it
  readonly lastHour: string;
  readonly weekdays: readonly number[];
  readonly from: string;
  readonly to: string;
  readonly remind: boolean;
  readonly amount: string;
  readonly unit: DoseUnit | null;
  readonly startedOn: string;
  readonly kind: TreatmentKind;
  readonly route: Route | null;
  readonly instructions: string;
  readonly status: TreatmentStatus;
  readonly stoppedOn: string;
};

export function emptyDraft(today: string, forCondition: string | null = null): TreatmentDraft {
  const typed = typedBirthDate(today);
  return {
    name: '',
    forCondition,
    when: null,
    plan: 'times',
    times: ['9:00'],
    every: '1',
    everyUnit: 'months',
    lastDate: typed,
    lastHour: '9:00',
    weekdays: [],
    from: typed,
    to: '',
    remind: true,
    amount: '',
    unit: null,
    startedOn: typed,
    kind: 'medicine',
    route: null,
    instructions: '',
    status: 'active',
    stoppedOn: typed,
  };
}

export function draftOf(t: Treatment, today: string): TreatmentDraft {
  const base: TreatmentDraft = {
    ...emptyDraft(today, t.forCondition),
    name: t.name,
    remind: t.remind,
    amount: t.dose ? String(t.dose.amount).replace('.', ',') : '',
    unit: t.dose?.unit ?? null,
    startedOn: typedBirthDate(t.startedOn),
    kind: t.kind,
    route: t.route,
    instructions: t.instructions,
    status: t.status,
    stoppedOn: typedBirthDate(t.stoppedOn ?? today),
  };
  const s = t.schedule;
  switch (s.mode) {
    case 'as-needed':
    case 'ongoing':
      return { ...base, when: s.mode, remind: true };
    case 'times':
      return { ...base, when: 'regular', plan: 'times', times: s.times.map(shownTime) };
    case 'days':
      return { ...base, when: 'regular', plan: 'days', weekdays: s.weekdays, times: s.times.map(shownTime) };
    case 'course':
      return { ...base, when: 'regular', plan: 'course', from: typedBirthDate(s.from), to: typedBirthDate(s.to), times: s.times.map(shownTime) };
    case 'every': {
      const [date, time] = s.lastTime.split('T');
      return { ...base, when: 'regular', plan: 'every', every: String(s.every), everyUnit: s.unit, lastDate: typedBirthDate(date), lastHour: shownTime(time) };
    }
  }
}

const FOREVER = '9999-12-31';
// The dates of the form may be old but never to come, except the days of «Por unos días».
const pastDate = (typed: string, today: string) => parseBirthDate(typed, today);
const anyDate = (typed: string) => parseBirthDate(typed, FOREVER);

function timesOf(typed: readonly string[]): readonly string[] | null {
  const times = typed.map(parseTime);
  if (times.length === 0 || times.some((t) => t === null)) return null;
  return [...new Set(times as string[])].sort();
}

// What is left to fill in, in the order of the sheet: empty when it can be saved.
export function missingOf(d: TreatmentDraft, today: string): readonly string[] {
  const missing: string[] = [];
  if (!d.name.trim()) missing.push('el nombre');
  if (!d.when) missing.push('cuándo lo tienes');
  if (d.when === 'regular') {
    if (d.plan === 'every') {
      if (!(Number(d.every) >= 1)) missing.push('cada cuánto');
      if (!pastDate(d.lastDate, today) || !parseTime(d.lastHour)) missing.push('la última vez');
    } else {
      if (d.plan === 'days' && d.weekdays.length === 0) missing.push('los días');
      if (d.plan === 'course') {
        const from = anyDate(d.from);
        const to = anyDate(d.to);
        if (!from || !to || to < from) missing.push('desde y hasta cuándo');
      }
      if (!timesOf(d.times)) missing.push('la hora');
    }
  }
  if (!!d.amount !== !!d.unit) missing.push(d.amount ? 'la unidad de la dosis' : 'la cantidad de la dosis');
  if (!pastDate(d.startedOn, today)) missing.push('cuándo empezaste');
  if (d.status === 'stopped' && !pastDate(d.stoppedOn, today)) missing.push('cuándo lo dejaste');
  return missing;
}

export const dateError = (typed: string, today: string) => birthDateError(typed, today);
export function courseError(d: TreatmentDraft): string | null {
  const from = anyDate(d.from);
  const to = anyDate(d.to);
  return from && to && to < from ? 'Tiene que ser después de «Desde».' : null;
}

function scheduleOf(d: TreatmentDraft, today: string): Schedule {
  if (d.when === 'as-needed' || d.when === 'ongoing') return { mode: d.when };
  const times = timesOf(d.times)!;
  switch (d.plan) {
    case 'times':
      return { mode: 'times', times };
    case 'days':
      return { mode: 'days', weekdays: [...d.weekdays].sort(), times };
    case 'course':
      return { mode: 'course', from: anyDate(d.from)!, to: anyDate(d.to)!, times };
    case 'every':
      return { mode: 'every', every: Number(d.every), unit: d.everyUnit, lastTime: `${pastDate(d.lastDate, today)}T${parseTime(d.lastHour)}` };
  }
}

// The treatment of a complete draft. Only «Regularmente» has reminders, and a stopped one has none.
export function inputOf(d: TreatmentDraft, today: string): TreatmentInput | null {
  if (missingOf(d, today).length > 0) return null;
  const stopped = d.status === 'stopped';
  return {
    name: d.name.trim(),
    kind: d.kind,
    dose: d.amount && d.unit ? { amount: Number(d.amount.replace(',', '.')), unit: d.unit } : null,
    route: d.route,
    schedule: scheduleOf(d, today),
    forCondition: d.forCondition,
    status: d.status,
    startedOn: pastDate(d.startedOn, today)!,
    stoppedOn: stopped ? pastDate(d.stoppedOn, today) : null,
    remind: d.when === 'regular' && !stopped && d.remind,
    instructions: d.instructions.trim(),
  };
}
