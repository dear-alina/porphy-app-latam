import { useMemo, useState } from 'react';
import { useProfileState } from '@/features/access-profile';
import { useServices } from '@/platform/use-services';
import type { OwnField } from '@/shared/domain/profile';
import { useToast } from '@/shared/ui/toast';
import type { LocalDate } from './daily-entry';
import { dayTitle } from './calendar';
import { emptySummary } from './day-summary';
import { fieldHistory } from './field-history';
import { historyRows } from './field-view';
import { todayLocal } from './today';
import { useDailyLog } from './use-daily-log';
import { useDaySummaries } from './use-day-summaries';

// The «Registro» tab: the chosen day (today when it opens), its log, the calendar of the days, and the
// sheets. The chosen day lives here, not in the route: changing day never stacks screens.
export function useLogScreen() {
  const { session, clock } = useServices();
  const today = todayLocal(new Date(clock.now()));
  const [selected, setSelected] = useState<LocalDate>(today);
  const log = useDailyLog(selected);
  const profile = useProfileState(session.current()?.uid ?? null);
  const toast = useToast();

  const [monthOpen, setMonthOpen] = useState(false);
  const [adding, setAdding] = useState<OwnField['block'] | null>(null);
  const [openField, setOpenField] = useState<string | null>(null); // the code of the own field whose sheet is open

  // The symptom fields by name, the type's and hers, for «Otros síntomas» in the calendar.
  const symptomLabels = useMemo(() => {
    const map = new Map<string, string>();
    for (const f of [...log.layout.skin, ...log.layout.symptoms, ...log.layout.suggestions]) map.set(f.code, f.label);
    for (const f of log.ownFields ?? []) if (f.block === 'symptoms') map.set(f.code, f.label);
    return map;
  }, [log.layout, log.ownFields]);
  const { days, summaries } = useDaySummaries(symptomLabels);
  const summaryOf = (date: LocalDate) => summaries.get(date) ?? emptySummary(date);

  const isToday = selected === today;
  // «Periodo» only once the profile is read, and never if «Masculino» was chosen at onboarding.
  const sex = profile.status === 'ready' || profile.status === 'terms-outdated' ? profile.profile.sex : null;
  const field = openField ? (log.ownFields ?? []).find((f) => f.code === openField) ?? null : null;

  return {
    ...log,
    today,
    selected,
    isToday,
    title: dayTitle(selected, today),
    question: isToday ? '¿Tuviste síntomas hoy?' : '¿Tuviste síntomas ese día?',
    showPeriod: sex !== null && sex !== 'male',
    selectedLine: summaries.get(selected)?.line ?? '',
    summaryOf,
    select: (date: LocalDate) => {
      if (date > today) return; // the future cannot be logged
      setSelected(date);
    },
    backToToday: () => setSelected(today),
    toast,

    monthOpen,
    openMonth: () => setMonthOpen(true),
    closeMonth: () => setMonthOpen(false),
    pickFromMonth: (date: LocalDate) => {
      setMonthOpen(false);
      if (date <= today) setSelected(date);
    },

    adding,
    openAdd: (block: OwnField['block']) => setAdding(block),
    closeAdd: () => setAdding(null),
    addField: (input: { label: string; kind: OwnField['kind']; code?: string; keep: boolean }) => {
      const block = adding ?? 'symptoms';
      const label = input.label.trim();
      log.ownFieldStore.add({ label, kind: input.kind, code: input.code, block, onlyDay: input.keep ? null : selected });
      setAdding(null);
      toast.show(input.keep ? `${label} añadido. Va a estar aquí mañana.` : isToday ? `${label} añadido solo para hoy.` : `${label} añadido solo para ese día.`);
    },

    field,
    historyRows: field ? historyRows(field, fieldHistory(days, field.code)) : [],
    openFieldSheet: (code: string) => setOpenField(code),
    closeFieldSheet: () => setOpenField(null),
    renameField: (target: OwnField, label: string) => {
      log.ownFieldStore.rename(target, label);
      toast.show('Nombre cambiado. Lo anotado se queda.');
    },
    archiveField: (target: OwnField) => {
      log.ownFieldStore.archive(target);
      setOpenField(null);
      toast.show(`${target.label} quitado del registro diario. Lo anotado se queda.`);
    },
    deleteField: async (target: OwnField) => {
      setOpenField(null);
      await log.deleteOwnField(target);
      toast.show(`${target.label} borrado.`);
    },
  };
}

export type LogScreenViewModel = ReturnType<typeof useLogScreen>;

// What the screen's pieces draw with: types and pure helpers, so a screen imports only its ViewModel.
export { MONTHS_BACK, WEEK_PAGES, daysOfPage, monthOf, monthOffsetOf, pageOf, type CalendarDay } from './calendar';
export type { FieldValue, LocalDate } from './daily-entry';
export type { DayLevel } from './day-level';
export type { DaySummary } from './day-summary';
export { URINE, valueText } from './field-view';
export type { LogField, OwnField } from '@/shared/domain/profile';
