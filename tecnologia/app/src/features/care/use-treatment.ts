import { useState } from 'react';
import { useConditions } from '@/features/daily-log';
import { useProfile } from '@/features/access-profile';
import { useServices } from '@/platform/use-services';
import { toLocalDate } from '@/shared/domain/date-label';
import { profileLabel } from './profile-label';
import { byNewest, momentOf, nextDose } from './schedule';
import { DOSE_WORDS, KIND_LABEL, ROUTE_LABEL, STATUS_LABEL, doseText, momentText, scheduleText, shownTime, type Treatment } from './treatment';
import { dateText } from './use-care';
import { useDayDoses } from './use-day-doses';
import { useTreatmentForm } from './use-treatment-form';
import { useTreatments } from './use-treatments';

const LAST = 3; // then «Ver todas»

// A treatment's page: its schedule, the next dose and «Tomas», the history (spec care).
export function useTreatment(id: string, onDeleted: () => void) {
  const { clock } = useServices();
  const { type } = useProfile();
  const { conditions } = useConditions();
  const model = useTreatments();
  const { store, treatments, doses } = model;
  const form = useTreatmentForm(store);
  const day = useDayDoses(undefined, model);
  const [all, setAll] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const now = momentOf(new Date(clock.now()));
  const today = toLocalDate(new Date(clock.now()));

  const t: Treatment | null = treatments?.find((x) => x.id === id) ?? null;
  const itsDoses = byNewest(doses.get(id) ?? []);
  const next = t && nextDose(t, now);
  const regular = !!t && t.schedule.mode !== 'as-needed' && t.schedule.mode !== 'ongoing';
  const words = t && DOSE_WORDS[t.kind];
  // With «Recordarme» off nothing is asked: the dose is noted from here. «Continuo» has no doses.
  const free = t && t.status === 'active' && t.schedule.mode !== 'ongoing' && !t.remind ? day.freeOf(t, itsDoses.filter((d) => d.date === today).reverse()) : null;

  return {
    loading: treatments === null,
    treatment: t && {
      name: t.name,
      line: [KIND_LABEL[t.kind], doseText(t.dose)].filter(Boolean).join(' · '),
      rows: [
        { label: 'Pauta', value: scheduleText(t.schedule) },
        { label: 'Hora', value: 'times' in t.schedule ? t.schedule.times.map(shownTime).join(', ') : null },
        { label: 'Para', value: t.forCondition ? (conditions?.find((c) => c.id === t.forCondition)?.name ?? null) : `Mi porfiria (${profileLabel(type)})` },
        { label: 'Próxima', value: next ? momentText(next.date, next.time, today) : null },
        { label: 'Recordarme', value: regular && t.status === 'active' ? (t.remind ? 'Encendido' : 'Apagado') : null },
        { label: 'Estado', value: STATUS_LABEL[t.status] },
        { label: 'Desde', value: dateText(t.startedOn, today) },
        { label: 'Dejé el', value: t.status === 'stopped' && t.stoppedOn ? dateText(t.stoppedOn, today) : null },
        { label: 'Vía', value: t.route ? ROUTE_LABEL[t.route] : null },
        { label: 'Indicaciones', value: t.instructions || null },
      ].flatMap((r) => (r.value ? [{ label: r.label, value: r.value }] : [])),
    },
    edit: () => t && form.edit(t),
    form,
    questions: day.questions.filter((q) => q.treatmentId === id),
    free,
    doses: (all ? itsDoses : itsDoses.slice(0, LAST)).map((d) => ({ id: d.id, when: momentText(d.date, d.time, today), answer: words ? (d.answer === 'yes' ? words.yes : words.no) : '' })),
    showsDoses: !!t && t.schedule.mode !== 'ongoing',
    more: !all && itsDoses.length > LAST ? () => setAll(true) : null,
    remove: {
      confirming,
      ask: () => setConfirming(true),
      cancel: () => setConfirming(false),
      confirm: () => {
        setConfirming(false);
        if (t) store.remove(t, doses.get(id) ?? []);
        onDeleted();
      },
    },
  };
}
