import { clockLabel } from '@/shared/domain/clock-time';
import { addDays, dayMonthLabel, shortDayLabel, weekdayName } from '@/shared/domain/date-label';

// A treatment the person says they follow, in their own words (RF-25, decision 6 of v1-resto-de-pantallas). The app
// keeps it and never recommends or judges it.
export type TreatmentKind = 'medicine' | 'procedure' | 'other';
export type DoseUnit = 'mg' | 'mg_per_kg' | 'mL' | 'unit' | 'tablet' | 'capsule' | 'puff' | 'drop' | 'application' | 'other';
export type Route = 'oral' | 'intravenous' | 'subcutaneous' | 'intramuscular' | 'topical' | 'inhaled' | 'other';
export type EveryUnit = 'days' | 'weeks' | 'months';
export type TreatmentStatus = 'active' | 'considering' | 'stopped';

export type Schedule =
  | { readonly mode: 'times'; readonly times: readonly string[] }
  // `lastTime`: the last time it was taken, «2026-12-09T09:00»; the next ones are counted from it.
  | { readonly mode: 'every'; readonly every: number; readonly unit: EveryUnit; readonly lastTime: string }
  | { readonly mode: 'days'; readonly weekdays: readonly number[]; readonly times: readonly string[] } // 0 is Sunday
  | { readonly mode: 'course'; readonly from: string; readonly to: string; readonly times: readonly string[] }
  | { readonly mode: 'as-needed' }
  | { readonly mode: 'ongoing' };

export type Treatment = {
  readonly id: string;
  readonly name: string;
  readonly kind: TreatmentKind;
  readonly dose: { readonly amount: number; readonly unit: DoseUnit } | null;
  readonly route: Route | null; // null: «No sé»
  readonly schedule: Schedule;
  readonly forCondition: string | null; // null: the porphyria; otherwise the id of another condition
  readonly status: TreatmentStatus;
  readonly startedOn: string;
  readonly stoppedOn: string | null;
  readonly remind: boolean;
  readonly instructions: string;
  readonly askedStillTakingAt: number | null;
  readonly createdAt: number;
};

// A dose: for a fixed schedule its id is `{date}_{slot}`, so answering twice changes the same one.
export type Dose = {
  readonly id: string;
  readonly date: string;
  readonly time: string; // HH:mm
  readonly slot: string | null; // the planned time, or null when it was not planned
  readonly answer: 'yes' | 'no';
};

export type TreatmentInput = Omit<Treatment, 'id' | 'createdAt' | 'askedStillTakingAt'>;

export const KIND_LABEL: Record<TreatmentKind, string> = { medicine: 'Medicamento', procedure: 'Procedimiento', other: 'Otro cuidado' };
export const STATUS_LABEL: Record<TreatmentStatus, string> = { active: 'Activo', considering: 'En conversación', stopped: 'Detenido' };
export const UNIT_LABEL: Record<DoseUnit, string> = {
  mg: 'mg',
  mg_per_kg: 'mg/kg',
  mL: 'mL',
  unit: 'unidad',
  tablet: 'tableta',
  capsule: 'cápsula',
  puff: 'inhalación',
  drop: 'gota',
  application: 'aplicación',
  other: 'otra',
};
const UNIT_PLURAL: Partial<Record<DoseUnit, string>> = {
  unit: 'unidades',
  tablet: 'tabletas',
  capsule: 'cápsulas',
  puff: 'inhalaciones',
  drop: 'gotas',
  application: 'aplicaciones',
};
export const ROUTE_LABEL: Record<Route, string> = {
  oral: 'Por boca',
  intravenous: 'Por la vena',
  subcutaneous: 'Bajo la piel',
  intramuscular: 'En el músculo',
  topical: 'En la piel',
  inhaled: 'Inhalada',
  other: 'Otra',
};

// The question of a dose and its answers, by kind.
export const DOSE_WORDS: Record<TreatmentKind, { question: string; yes: string; no: string; doneToday: string; notToday: string }> = {
  medicine: { question: '¿Lo tomaste?', yes: 'Sí, lo tomé', no: 'No lo tomé', doneToday: 'Tomado hoy', notToday: 'No lo tomé' },
  procedure: { question: '¿Te lo hicieron?', yes: 'Sí, hecho', no: 'Esta vez no', doneToday: 'Hecho hoy', notToday: 'Esta vez no' },
  other: { question: '¿Lo usaste hoy?', yes: 'Sí', no: 'Hoy no', doneToday: 'Usado hoy', notToday: 'Hoy no' },
};

// «2,5 mg/kg», «1 tableta», «2 tabletas»; with «otra», only the amount.
export function doseText(dose: Treatment['dose']): string | null {
  if (!dose) return null;
  const amount = String(dose.amount).replace('.', ',');
  if (dose.unit === 'other') return amount;
  return `${amount} ${dose.amount === 1 ? UNIT_LABEL[dose.unit] : (UNIT_PLURAL[dose.unit] ?? UNIT_LABEL[dose.unit])}`;
}

const list = (items: readonly string[]) => (items.length <= 1 ? (items[0] ?? '') : `${items.slice(0, -1).join(', ')} y ${items[items.length - 1]}`);
export const WEEKDAYS = [1, 2, 3, 4, 5, 6, 0] as const; // Monday first, as the week strip
const WEEKDAY_NAME = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
export const weekdayLabel = (day: number) => WEEKDAY_NAME[day];
const WEEKDAY_PLURAL = ['domingos', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábados'];

// «Todos los días», «3 veces al día», «Cada mes», «Cada 2 semanas», «Lunes y jueves», «Del 3 al 10 de diciembre».
export function scheduleText(s: Schedule): string {
  switch (s.mode) {
    case 'times':
      return s.times.length > 1 ? `${s.times.length} veces al día` : 'Todos los días';
    case 'every': {
      const one = { days: 'día', weeks: 'semana', months: 'mes' }[s.unit];
      const many = { days: 'días', weeks: 'semanas', months: 'meses' }[s.unit];
      return s.every === 1 ? (s.unit === 'days' ? 'Todos los días' : `Cada ${one}`) : `Cada ${s.every} ${many}`;
    }
    case 'days': {
      const names = WEEKDAYS.filter((d) => s.weekdays.includes(d)).map((d) => WEEKDAY_PLURAL[d]);
      return `Los ${list(names)}`;
    }
    case 'course':
      return `Del ${dayMonthLabel(s.from)} al ${dayMonthLabel(s.to)}`;
    case 'as-needed':
      return 'Según necesidad';
    case 'ongoing':
      return 'Continuo';
  }
}

// «Medicamento · Cada mes · bajo la piel».
export function treatmentLine(t: Pick<Treatment, 'kind' | 'schedule' | 'route'>): string {
  return [KIND_LABEL[t.kind], scheduleText(t.schedule), t.route && t.route !== 'other' ? ROUTE_LABEL[t.route].toLowerCase() : null].filter(Boolean).join(' · ');
}

// «Hoy · 8:10», «9 ene · 9:00», «9 ene 2027 · 9:00».
// «9:00 a. m.» (decision 21): what the person reads; it is kept as HH:mm.
export const shownTime = (time: string): string => clockLabel(time);
export function momentText(date: string, time: string, today: string): string {
  const day = date === today ? 'Hoy' : date === addDays(today, 1) ? 'Mañana' : date === addDays(today, -1) ? 'Ayer' : shortDayLabel(date, date > today ? undefined : today);
  return `${day} · ${shownTime(time)}`;
}

// «hoy», «mañana», «el viernes» (within a week) or «el 9 de enero»: for the home's «Givlaari el viernes».
export function whenText(date: string, today: string): string {
  if (date === today) return 'hoy';
  if (date === addDays(today, 1)) return 'mañana';
  if (date < addDays(today, 7)) return `el ${weekdayName(date)}`;
  return `el ${dayMonthLabel(date)}`;
}

const STATUS_ORDER: Record<TreatmentStatus, number> = { active: 0, considering: 1, stopped: 2 };

// Active first, then «En conversación», and the stopped ones last; within a state, in the order they were added.
export function byStatus(list: readonly Treatment[]): Treatment[] {
  return [...list].sort((a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status] || a.createdAt - b.createdAt);
}
export const activeText = (n: number) => (n === 1 ? '1 activo' : `${n} activos`);
