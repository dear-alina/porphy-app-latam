import { useEffect, useReducer } from 'react';
import { useServices } from '@/platform/use-services';
import { toLocalDate } from '@/shared/domain/date-label';
import { freeDoseBlock, freeDoseLimit, freeOn, onePerTreatment, plannedOn, type FreeBlock } from './day-doses';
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
  readonly at: string; // the planned time, HH:mm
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
  readonly canAdd: boolean;
  readonly count: string | null; // «2 hoy», «1 ese día»
  readonly limit: string | null; // why one more cannot be noted now
  readonly noted: readonly {
    readonly id: string;
    readonly time: string;
    readonly at: string; // HH:mm, to change it
    readonly setTime: (time: string) => void;
    readonly timeError: (time: string) => string | null; // the new time would break the limit
    readonly remove: () => void;
  }[];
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
      at: slot.time,
      question: words.question,
      yes: words.yes,
      no: words.no,
      answered: !dose ? null : dose.answer === 'no' ? words.notToday : isToday ? words.doneToday : words.yes,
      answer: (answer) => store.setDose(treatment.id, { id, date: slot.date, time: slot.time, slot: slot.time, answer }),
      clear: () => store.removeDose(treatment.id, id),
    };
  };

  // A dose that was not planned: now, or the same hour on the day being looked at; its time can be changed. Its limit
  // by route keeps from noting more by mistake (decision 21).
  const nowTime = momentOf(new Date(clock.now())).time;
  const why = (block: FreeBlock | null) =>
    !block ? null : block.reason === 'day' ? `Ya anotaste ${block.count} ${isToday ? 'hoy' : 'ese día'}.` : `La siguiente se puede anotar desde las ${shownTime(block.from)}`;
  const freeOf = (treatment: Treatment, noted: readonly Dose[]): FreeDose => {
    const limit = freeDoseLimit(treatment);
    const blocked = freeDoseBlock(
      limit,
      noted.map((d) => d.time),
      nowTime,
    );
    return {
      key: treatment.id,
      treatmentId: treatment.id,
      name: treatment.name,
      add: noted.length ? 'Tomé otra dosis' : 'Tomé una dosis',
      canAdd: blocked === null,
      count: noted.length ? `${noted.length} ${isToday ? 'hoy' : 'ese día'}` : null,
      limit: why(blocked),
      // The clock is read again on pressing: the row may have been drawn before the time came.
      onAdd: () => {
        const at = clock.now();
        const time = momentOf(new Date(at)).time;
        if (freeDoseBlock(limit, noted.map((d) => d.time), time)) return;
        store.setDose(treatment.id, { id: `free-${at}`, date: on, time, slot: null, answer: 'yes' });
      },
      noted: noted.map((d) => {
        const timeError = (time: string) =>
          why(
            freeDoseBlock(
              { ...limit, perDay: Infinity },
              noted.filter((o) => o.id !== d.id).map((o) => o.time),
              time,
            ),
          );
        return {
          id: d.id,
          time: shownTime(d.time),
          at: d.time,
          setTime: (time) => {
            if (!timeError(time)) store.setDose(treatment.id, { ...d, time });
          },
          timeError,
          remove: () => store.removeDose(treatment.id, d.id),
        };
      }),
    };
  };

  // While a dose waits for its time, the row looks at the clock again every minute, so the button comes back by itself.
  const free = freeOn(treatments ?? [], doses, on).map((f) => freeOf(f.treatment, f.doses));
  const waiting = free.some((f) => f.limit?.startsWith('La siguiente'));
  const [, tick] = useReducer((n: number) => n + 1, 0);
  useEffect(() => {
    if (!waiting) return;
    const id = setInterval(tick, 60_000);
    return () => clearInterval(id);
  }, [waiting]);

  return {
    isToday,
    questions: plannedOn(treatments ?? [], doses, on).map((p) => questionOf(p.treatment, p.slot, p.dose)),
    // The log's one row per treatment (spec daily-log).
    oneEach: <Q extends DoseQuestion>(questions: readonly Q[]) => onePerTreatment(questions, isToday ? nowTime : null),
    free,
    freeOf,
  };
}

export type DayDosesModel = ReturnType<typeof useDayDoses>;
