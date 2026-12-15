import { doseIdOf, slotsOn, type Slot } from './schedule';
import type { Dose, Treatment } from './treatment';
import { byStatus } from './treatment';

// The doses of a day (pure): the ones planned for it, with their question, and the treatments «Según necesidad»,
// with what was noted that day. «Continuo» has none, and without «Recordarme» nothing is asked (RF-25, D187).
export type PlannedDose = { readonly key: string; readonly treatment: Treatment; readonly slot: Slot; readonly dose: Dose | null };
export type FreeDoses = { readonly key: string; readonly treatment: Treatment; readonly doses: readonly Dose[] };

type DosesById = ReadonlyMap<string, readonly Dose[]>;
const ofDay = (doses: DosesById, id: string, date: string) => (doses.get(id) ?? []).filter((d) => d.date === date).sort((a, b) => a.time.localeCompare(b.time));

export function plannedOn(treatments: readonly Treatment[], doses: DosesById, date: string): readonly PlannedDose[] {
  return byStatus(treatments)
    .filter((t) => t.remind)
    .flatMap((treatment) => {
      const noted = ofDay(doses, treatment.id, date);
      return slotsOn(treatment, date).map((slot) => {
        const id = doseIdOf(slot);
        return { key: `${treatment.id}:${id}`, treatment, slot, dose: noted.find((d) => d.id === id) ?? null };
      });
    })
    .sort((a, b) => a.slot.time.localeCompare(b.slot.time));
}

export function freeOn(treatments: readonly Treatment[], doses: DosesById, date: string): readonly FreeDoses[] {
  return byStatus(treatments)
    .filter((t) => t.status === 'active' && t.schedule.mode === 'as-needed' && t.startedOn <= date)
    .map((treatment) => ({ key: treatment.id, treatment, doses: ofDay(doses, treatment.id, date) }));
}

// How often a «Según necesidad» can be noted (decision 21 of v1-resto-de-pantallas): it only stops noting more by
// mistake, it never recommends a dose (RNF-07). `gapMinutes`: the least time between two; `perDay`: the most in a day.
export type FreeLimit = { readonly gapMinutes: number; readonly perDay: number };

export function freeDoseLimit(treatment: Pick<Treatment, 'kind' | 'route'>): FreeLimit {
  if (treatment.kind === 'procedure') return { gapMinutes: 0, perDay: 1 };
  switch (treatment.route) {
    case 'intravenous':
    case 'intramuscular':
    case 'subcutaneous':
      return { gapMinutes: 240, perDay: 2 };
    case 'oral':
      return { gapMinutes: 60, perDay: 6 };
    case 'topical':
      return { gapMinutes: 60, perDay: 8 };
    case 'inhaled':
      return { gapMinutes: 15, perDay: 12 };
    default:
      return { gapMinutes: 30, perDay: 8 };
  }
}

const minutesOf = (time: string) => {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
};
const timeOf = (minutes: number) => `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;

// Why one more cannot be noted at `time` on a day that already has `others` (HH:mm), or null when it can.
// `from`: the first time it can, that same day.
export type FreeBlock = { readonly reason: 'day'; readonly count: number } | { readonly reason: 'gap'; readonly from: string };

export function freeDoseBlock(limit: FreeLimit, others: readonly string[], time: string): FreeBlock | null {
  if (others.length >= limit.perDay) return { reason: 'day', count: others.length };
  const at = minutesOf(time);
  const near = others.map(minutesOf).filter((m) => Math.abs(m - at) < limit.gapMinutes);
  if (near.length === 0) return null;
  const from = Math.max(...near) + limit.gapMinutes;
  return from >= 24 * 60 ? { reason: 'day', count: others.length } : { reason: 'gap', from: timeOf(from) };
}

// The log keeps one row per treatment (spec daily-log): the first question still open up to `now`, else the last one
// answered, else the next one. `at`: the planned time, HH:mm; the questions come in time order.
export function onePerTreatment<Q extends { readonly treatmentId: string; readonly at: string; readonly answered: string | null }>(questions: readonly Q[], now: string | null): Q[] {
  const ids = [...new Set(questions.map((q) => q.treatmentId))];
  return ids.map((id) => {
    const own = questions.filter((q) => q.treatmentId === id);
    const due = now === null ? own : own.filter((q) => q.at <= now);
    return due.find((q) => !q.answered) ?? due.filter((q) => q.answered).at(-1) ?? own[0];
  });
}
