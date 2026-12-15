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
