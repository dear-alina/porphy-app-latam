import { useEffect, useMemo, useState } from 'react';
import { useProfileState } from '@/features/access-profile';
import { useServices } from '@/platform/use-services';
import type { OwnField } from '@/shared/domain/profile';
import { useToast } from '@/shared/ui/toast';
import { isLogged, type LocalDate } from './daily-entry';
import { dayHeading } from './calendar';
import { emptySummary } from './day-summary';
import { fieldHistory } from './field-history';
import { historyRows } from './field-view';
import { progressOf, rewardOf, saveButton } from './save-progress';
import { shortDayLabel } from '@/shared/domain/date-label';
import { todayLocal } from './today';
import { useDailyLog } from './use-daily-log';
import { useDaySummaries } from './use-day-summaries';
import { CONDITION_COLORS, PORPHYRIA_DOT, dotOf, nextColor, type ConditionColor } from './condition';
import { useConditions } from './use-conditions';
import { useLesionLog } from './use-lesion-log';
import { useLoggedCount } from './use-logged-count';

// The thank-you after saving a day for the first time.
export type Reward = { after: number; badge: number | null; next: number | null; hospital: boolean; when: string };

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
  // The sheet «Añadir un síntoma» and where it adds: the porphyria's symptoms, the mood, or another condition.
  const [adding, setAdding] = useState<{ block: OwnField['block']; conditionId?: string; conditionName?: string } | null>(null);
  const [addingCondition, setAddingCondition] = useState(false);
  const conditionsState = useConditions();
  const [openField, setOpenField] = useState<string | null>(null); // the code of the own field whose sheet is open
  const loggedCount = useLoggedCount();
  const [reward, setReward] = useState<Reward | null>(null);
  const [thanksDue, setThanksDue] = useState<ReadonlySet<LocalDate>>(new Set()); // days a lesion saved quietly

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
  // The conditions written at onboarding come to the log once, as soon as both lists are read.
  const onboardingConditions = profile.status === 'ready' || profile.status === 'terms-outdated' ? profile.profile.otherConditions : null;
  useEffect(() => {
    if (onboardingConditions && conditionsState.conditions) conditionsState.store.seedFromProfile(conditionsState.conditions, onboardingConditions);
  }, [onboardingConditions, conditionsState.conditions, conditionsState.store]);
  const conditions = (conditionsState.conditions ?? []).filter((c) => !c.archived);
  // «Periodo» only once the profile is read, and never if «Masculino» was chosen at onboarding.
  const sex = profile.status === 'ready' || profile.status === 'terms-outdated' ? profile.profile.sex : null;
  const markThanksDue = (date: LocalDate) => setThanksDue((s) => new Set([...s, date]));
  const lesions = useLesionLog({
    selected,
    today,
    words: log.layout.lesion,
    values: log.day.values,
    saveDayQuietly: log.saveLesionActivity,
    toast,
    onFirstSave: markThanksDue,
  });
  const when = selected === today ? 'hoy' : shortDayLabel(selected, today);
  const button = saveButton({ day: log.day, date: selected, today, status: log.status, saved: log.saved, thanksDue: thanksDue.has(selected), extra: lesions.activity });
  const thank = (after: number) => {
    setThanksDue((s) => new Set([...s].filter((d) => d !== selected)));
    setReward({ ...rewardOf(after), hospital: log.day.erVisit || log.day.hospitalStay, when });
  };
  // Saving a day for the first time thanks her with the days logged (which only grows with an answered
  // day, as on the home); saving it again only says so.
  const save = () => {
    const counts = !log.logged && isLogged(log.day);
    log.save();
    if (!log.saved) thank((loggedCount ?? 0) + (counts ? 1 : 0));
    else toast.show('Actualizado');
  };

  const field = openField ? (log.ownFields ?? []).find((f) => f.code === openField) ?? null : null;

  return {
    ...log,
    today,
    selected,
    isToday,
    heading: dayHeading(selected, today),
    question: isToday ? '¿Tuviste síntomas hoy?' : '¿Tuviste síntomas ese día?',
    showPeriod: sex !== null && sex !== 'male',
    summaryOf,
    select: (date: LocalDate) => {
      if (date > today) return; // the future cannot be logged
      setSelected(date);
    },
    backToToday: () => setSelected(today),
    saveButton: button,
    saveProgress: progressOf(log.day, lesions.activity),
    // What the button does: save, try again, give the thank-you still due, or nothing new (the screen
    // scrolls to the top).
    pressSave: (): 'top' | null => {
      if (button.action === 'save') save();
      else if (button.action === 'retry') log.save();
      else if (button.action === 'thanks') thank(loggedCount ?? 0);
      else return 'top';
      return null;
    },
    reward,
    closeReward: () => setReward(null),
    lesions,
    toast,

    monthOpen,
    openMonth: () => setMonthOpen(true),
    closeMonth: () => setMonthOpen(false),
    pickFromMonth: (date: LocalDate) => {
      setMonthOpen(false);
      if (date <= today) setSelected(date);
    },

    adding,
    openAdd: (block: OwnField['block']) => setAdding({ block }),
    closeAdd: () => setAdding(null),
    addField: (input: { label: string; kind: OwnField['kind']; code?: string; keep: boolean }) => {
      const target = adding ?? { block: 'symptoms' as const };
      const label = input.label.trim();
      log.ownFieldStore.add({ label, kind: input.kind, code: input.code, block: target.block, conditionId: target.conditionId, onlyDay: input.keep ? null : selected });
      setAdding(null);
      toast.show(input.keep ? `${label} añadido. Va a estar aquí mañana.` : isToday ? `${label} añadido solo para hoy.` : `${label} añadido solo para ese día.`);
    },

    // Other conditions (RF-07, RF-17): a card each, under the porphyria's, which then carries its label.
    porphyriaLabel: conditions.length === 0 ? null : { name: log.type === 'hepatic-general' || log.type === 'cutaneous-general' ? 'Porfiria (en estudio)' : 'Mi porfiria', dot: PORPHYRIA_DOT },
    conditions: conditions.map((c) => ({
      id: c.id,
      name: c.name,
      dot: dotOf(c.color),
      answer: log.day.conditions[c.id] ?? null,
      fields: log.conditionFields(c.id),
    })),
    openAddForCondition: (id: string, name: string) => setAdding({ block: 'condition', conditionId: id, conditionName: name }),
    addingCondition,
    conditionColors: CONDITION_COLORS,
    nextConditionColor: nextColor(conditionsState.conditions ?? []),
    openAddCondition: () => setAddingCondition(true),
    closeAddCondition: () => setAddingCondition(false),
    addCondition: (name: string, color: ConditionColor) => {
      const { result, condition } = conditionsState.store.add(conditionsState.conditions ?? [], name, color);
      setAddingCondition(false);
      log.setCondition(condition.id, 'some'); // as the prototype: she adds it because she has something to log
      toast.show(result === 'exists' ? 'Ya está en tu lista' : result === 'restored' ? 'Recuperada · vuelve a tu registro' : 'Enfermedad añadida');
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
export { MILESTONES, type SaveButton } from './save-progress';
export { COMPARED, DURATIONS, PLACES, type Compared, type Duration } from './lesion';
export type { ConditionColor } from './condition';
export type { LesionLog, PhotoView } from './use-lesion-log';
export type { FieldOption, LesionWords } from '@/shared/domain/profile';
export type { SaveStatus } from './save-status';
export type { LogField, OwnField } from '@/shared/domain/profile';
