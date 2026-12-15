import { useServices } from '@/platform/use-services';
import { toLocalDate } from '@/shared/domain/date-label';
import { momentOf, nextReminder } from './schedule';
import { whenText } from './treatment';
import { useDayDoses, type DoseQuestion } from './use-day-doses';
import { useTreatments } from './use-treatments';

// What the home's «Hoy» card says about the treatments with «Recordarme» on (spec home): today's dose, with its
// answer, or the next one («Givlaari el viernes»). null while they are being read; `none`: there is not any.
export type HomeTreatment = { status: 'none' } | { status: 'today'; text: string; dose: DoseQuestion } | { status: 'next'; text: string };

export function useHomeTreatment(): HomeTreatment | null {
  const { clock } = useServices();
  const model = useTreatments();
  const { questions } = useDayDoses(undefined, model);
  if (model.treatments === null) return null;
  const now = new Date(clock.now());
  // The first one without an answer; with all of them answered, the last one, so «Cambiar» stays at hand.
  const dose = questions.find((q) => q.answered === null) ?? questions[questions.length - 1];
  if (dose) return { status: 'today', text: `${dose.name} hoy`, dose };
  const next = nextReminder(model.treatments, momentOf(now));
  return next ? { status: 'next', text: `${next.treatment.name} ${whenText(next.slot.date, toLocalDate(now))}` } : { status: 'none' };
}
