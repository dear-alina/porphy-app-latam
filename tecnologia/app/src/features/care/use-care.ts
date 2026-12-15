import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useProfile } from '@/features/access-profile';
import { PORPHYRIA_DOT, dotOf, useConditions } from '@/features/daily-log';
import { useServices } from '@/platform/use-services';
import { dayMonthLabel, parseLocalDate, shortDayLabel, toLocalDate } from '@/shared/domain/date-label';
import { useStillAsks } from './use-still-asks';
import { profileLabel } from './profile-label';
import { asksStillTaking, lastTaken, momentOf, nextDose, nextReminder } from './schedule';
import { STATUS_LABEL, activeText, byStatus, doseText, momentText, treatmentLine, type Treatment, type TreatmentStatus } from './treatment';
import { useDayDoses, type DoseQuestion, type FreeDose } from './use-day-doses';
import { useStopTreatment } from './use-stop-treatment';
import { useTreatmentForm } from './use-treatment-form';
import { useTreatments } from './use-treatments';

export const VISIBLE = 5; // then «Ver N más»

export type TreatmentCard = {
  readonly id: string;
  readonly name: string;
  readonly line: string;
  readonly status: TreatmentStatus;
  readonly statusLabel: string;
  readonly rows: readonly { readonly label: string; readonly value: string }[];
  readonly questions: readonly DoseQuestion[];
  readonly free: FreeDose | null;
  readonly stillTaking: { readonly yes: () => void; readonly no: () => void } | null;
  readonly open: () => void;
};
export type TreatmentGroup = {
  readonly id: string;
  readonly name: string;
  readonly dot: string;
  readonly summary: string;
  readonly open: boolean;
  readonly toggle: () => void;
  readonly add: () => void;
  readonly cards: readonly TreatmentCard[];
  readonly more: number;
  readonly showAll: () => void;
};

// «3 de marzo», with the year when it is not this one.
export const dateText = (date: string, today: string) => (parseLocalDate(date).getFullYear() === parseLocalDate(today).getFullYear() ? dayMonthLabel(date) : `${dayMonthLabel(date)} de ${parseLocalDate(date).getFullYear()}`);

// The «Cuidados» tab (spec care, «Lista de tratamientos»): what the person says they follow, in their order, with
// today's doses. No totals, percentages or streaks.
export function useCare() {
  const router = useRouter();
  const { clock } = useServices();
  const { type } = useProfile();
  const { conditions } = useConditions();
  const model = useTreatments();
  const { store, treatments, doses } = model;
  const form = useTreatmentForm(store);
  const stop = useStopTreatment(store);
  const day = useDayDoses(undefined, model);
  const asks = useStillAsks();
  const now = momentOf(new Date(clock.now()));
  const today = toLocalDate(new Date(clock.now()));
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set()); // groups showing more than five
  const [toggled, setToggled] = useState<ReadonlySet<string>>(new Set()); // groups turned from how they start

  const all = byStatus(treatments ?? []);
  const cardOf = (t: Treatment): TreatmentCard => {
    const itsDoses = doses.get(t.id) ?? [];
    const next = t.remind ? nextDose(t, now) : null;
    const last = lastTaken(itsDoses);
    const asNeeded = t.schedule.mode === 'as-needed';
    const rows = [
      { label: 'Desde', value: dateText(t.startedOn, today) },
      { label: 'Próximo recordatorio', value: next && momentText(next.date, next.time, today) },
      { label: 'Dosis', value: doseText(t.dose) },
      { label: 'Última vez', value: last && momentText(last.date, last.time, today) },
      { label: 'Nota', value: t.instructions || null },
      { label: 'Dejé el', value: t.status === 'stopped' && t.stoppedOn ? dateText(t.stoppedOn, today) : null },
    ].flatMap((r) => (r.value ? [{ label: r.label, value: r.value }] : []));
    return {
      id: t.id,
      name: t.name,
      line: treatmentLine(t),
      status: t.status,
      statusLabel: STATUS_LABEL[t.status],
      rows,
      questions: day.questions.filter((q) => q.treatmentId === t.id),
      free: asNeeded ? (day.free.find((f) => f.treatmentId === t.id) ?? null) : null,
      stillTaking: asks && asksStillTaking(t, itsDoses, today) ? { yes: () => void store.stillTaking(t), no: () => stop.ask(t) } : null,
      open: () => router.push({ pathname: '/treatment/[id]', params: { id: t.id } }),
    };
  };

  const flip = (set: ReadonlySet<string>, id: string) => {
    const next = new Set(set);
    if (!next.delete(id)) next.add(id);
    return next;
  };
  const groupOf = (id: string, name: string, dot: string, list: readonly Treatment[], startsOpen: boolean, forCondition: string | null): TreatmentGroup => {
    const shown = expanded.has(id) ? list : list.slice(0, VISIBLE);
    const active = list.filter((t) => t.status === 'active').length;
    return {
      id,
      name,
      dot,
      summary: list.length === 0 ? 'Sin tratamientos todavía' : activeText(active),
      open: startsOpen !== toggled.has(id),
      toggle: () => setToggled((s) => flip(s, id)),
      add: () => form.add(forCondition),
      cards: shown.map(cardOf),
      more: list.length - shown.length,
      showAll: () => setExpanded((s) => new Set(s).add(id)),
    };
  };

  // A treatment for a condition that was taken out of the list stays, with the porphyria's.
  const others = (conditions ?? []).filter((c) => !c.archived);
  const known = new Set(others.map((c) => c.id));
  const reminder = nextReminder(all, now);
  const label = profileLabel(type);
  return {
    loading: treatments === null,
    empty: treatments !== null && all.length === 0,
    heading: `Mi registro de tratamientos · ${label}`,
    activeText: activeText(all.filter((t) => t.status === 'active').length),
    reminder: reminder && `Recordatorio · ${shortDayLabel(reminder.slot.date)} · ${reminder.treatment.name}`,
    grouped: others.length > 0,
    groups: [
      groupOf('porphyria', `Mi porfiria (${label})`, PORPHYRIA_DOT, all.filter((t) => !t.forCondition || !known.has(t.forCondition)), true, null),
      ...others.map((c) => groupOf(c.id, c.name, dotOf(c.color), all.filter((t) => t.forCondition === c.id), false, c.id)),
    ],
    add: () => form.add(null),
    form,
    stop,
  };
}

export type CareViewModel = ReturnType<typeof useCare>;
