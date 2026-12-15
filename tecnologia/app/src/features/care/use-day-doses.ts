import { useServices } from '@/platform/use-services';
import { toLocalDate } from '@/shared/domain/date-label';
import { freeOn, plannedOn } from './day-doses';
import { doseIdOf, momentOf, type Slot } from './schedule';
import { DOSE_WORDS, momentText, shownTime, type Dose, type Treatment } from './treatment';
import { useTreatments } from './use-treatments';

export { parseTime } from '@/shared/domain/clock-time';

// What a dose row draws. `answered`: the line after answering («Tomado hoy»), null while it asks.
export type DoseQuestion = {
  readonly key: string;
  readonly treatmentId: string;
  readonly name: string;
  readonly when: string; // «Hoy · 9:00»
  readonly time: string; // «9:00»
  readonly question: string;
  readonly yes: string;
  readonly no: string;
  readonly answered: string | null;
  readonly answer: (answer: 'yes' | 'no') => void;
  readonly clear: () => void;
};
// «Según necesidad»: its button and what was noted that day.
export type FreeDose = {
  readonly key: string;
  readonly treatmentId: string;
  readonly name: string;
  readonly add: string; // «Tomé una dosis» or «Tomé otra dosis»
  readonly onAdd: () => void;
  readonly noted: readonly { readonly id: string; readonly time: string; readonly setTime: (time: string) => void; readonly remove: () => void }[];
};

export type TreatmentsModel = ReturnType<typeof useTreatments>;

// Notes the doses of one day: the same ones in «Cuidados», in the log and on the home, saved at once, without
// waiting for «Guardar hoy» (spec care, «Anotar una toma según la clase»).
export function useDayDoses(date?: string, shared?: TreatmentsModel) {
  const { clock } = useServices();
  const own = useTreatments();
  const { store, treatments, doses } = shared ?? own;
  const today = toLocalDate(new Date(clock.now()));
  const on = date ?? today;
  const isToday = on === today;

  const questionOf = (treatment: Treatment, slot: Slot, dose: Dose | null): DoseQuestion => {
    const words = DOSE_WORDS[treatment.kind];
    const id = doseIdOf(slot);
    return {
      key: `${treatment.id}:${id}`,
      treatmentId: treatment.id,
      name: treatment.name,
      when: momentText(slot.date, slot.time, today),
      time: shownTime(slot.time),
      question: words.question,
      yes: words.yes,
      no: words.no,
      answered: !dose ? null : dose.answer === 'no' ? words.notToday : isToday ? words.doneToday : words.yes,
      answer: (answer) => store.setDose(treatment.id, { id, date: slot.date, time: slot.time, slot: slot.time, answer }),
      clear: () => store.removeDose(treatment.id, id),
    };
  };

  // A dose that was not planned: now, or the same hour on the day being looked at; its time can be changed.
  const addNow = (treatment: Treatment) => {
    const at = clock.now();
    store.setDose(treatment.id, { id: `free-${at}`, date: on, time: momentOf(new Date(at)).time, slot: null, answer: 'yes' });
  };
  const freeOf = (treatment: Treatment, noted: readonly Dose[]): FreeDose => ({
    key: treatment.id,
    treatmentId: treatment.id,
    name: treatment.name,
    add: noted.length ? 'Tomé otra dosis' : 'Tomé una dosis',
    onAdd: () => addNow(treatment),
    noted: noted.map((d) => ({
      id: d.id,
      time: shownTime(d.time),
      setTime: (time) => store.setDose(treatment.id, { ...d, time }),
      remove: () => store.removeDose(treatment.id, d.id),
    })),
  });

  return {
    isToday,
    questions: plannedOn(treatments ?? [], doses, on).map((p) => questionOf(p.treatment, p.slot, p.dose)),
    free: freeOn(treatments ?? [], doses, on).map((f) => freeOf(f.treatment, f.doses)),
    freeOf,
  };
}

export type DayDosesModel = ReturnType<typeof useDayDoses>;
