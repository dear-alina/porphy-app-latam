import { useState } from 'react';
import { useServices } from '@/platform/use-services';
import { PORPHYRIA_DOT, dotOf, useConditions } from '@/features/daily-log';
import { useProfile } from '@/features/access-profile';
import { profileLabel } from './profile-label';
import { toLocalDate } from '@/shared/domain/date-label';
import { KIND_LABEL, ROUTE_LABEL, STATUS_LABEL, UNIT_LABEL, WEEKDAYS, weekdayLabel, type DoseUnit, type EveryUnit, type Route, type Treatment, type TreatmentKind, type TreatmentStatus } from './treatment';
import { courseError, draftOf, emptyDraft, inputOf, missingOf, type Plan, type TreatmentDraft, type When } from './treatment-draft';
import type { TreatmentStore } from './treatment-store';

export const PORPHYRIA = 'porphyria'; // the id of «Mi porfiria» among the choices of «Para»
const NO_ROUTE = 'unknown';
export const MAX_TIMES = 6;

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const entries = <T extends string>(labels: Record<T, string>) => (Object.keys(labels) as T[]).map((value) => ({ value, label: labels[value] }));

const WHEN: { value: When; label: string }[] = [
  { value: 'regular', label: 'Regularmente' },
  { value: 'as-needed', label: 'Según necesidad' },
  { value: 'ongoing', label: 'Continuo' },
];
const PLANS: { code: Plan; name: string }[] = [
  { code: 'times', name: 'Varias veces al día' },
  { code: 'every', name: 'Cada…' },
  { code: 'days', name: 'Ciertos días' },
  { code: 'course', name: 'Por unos días' },
];
const EVERY_UNITS: { code: EveryUnit; one: string; many: string }[] = [
  { code: 'days', one: 'día', many: 'días' },
  { code: 'weeks', one: 'semana', many: 'semanas' },
  { code: 'months', one: 'mes', many: 'meses' },
];

// «Añadir tratamiento» and «Editar tratamiento»: one form for both (spec care, «Añadir y editar un tratamiento»).
export function useTreatmentForm(store: TreatmentStore, onSaved?: (t: Treatment) => void) {
  const { clock, notifications } = useServices();
  const { type } = useProfile();
  const { conditions } = useConditions();
  const today = toLocalDate(new Date(clock.now()));
  const [editing, setEditing] = useState<Treatment | null>(null);
  const [draft, setDraft] = useState<TreatmentDraft | null>(null);
  const [details, setDetails] = useState(false);

  const set = (patch: Partial<TreatmentDraft>) => setDraft((d) => d && { ...d, ...patch });
  const close = () => setDraft(null);
  const missing = draft ? missingOf(draft, today) : [];

  const save = () => {
    const input = draft && inputOf(draft, today);
    if (!input) return;
    const saved = editing ? store.update(editing, input) : store.add(input);
    close();
    onSaved?.(saved);
    // The first reminder asks for the phone's permission (spec notifications), never the app when it opens.
    if (saved.remind) void notifications.permission().then((p) => (p === 'undetermined' ? notifications.requestPermission() : p));
  };

  const active = (conditions ?? []).filter((c) => !c.archived || c.id === draft?.forCondition);
  return {
    visible: draft !== null,
    isNew: editing === null,
    title: editing ? 'Editar tratamiento' : 'Añadir tratamiento',
    saveTitle: editing ? 'Guardar' : 'Añadir tratamiento',
    draft,
    set,
    details: { open: details, toggle: () => setDetails((o) => !o) },
    add: (forCondition: string | null = null) => {
      setEditing(null);
      setDetails(false);
      setDraft(emptyDraft(today, forCondition));
    },
    edit: (t: Treatment) => {
      setEditing(t);
      setDetails(true);
      setDraft(draftOf(t, today));
    },
    close,
    save,
    canSave: draft !== null && missing.length === 0,
    missing: missing.length ? `Falta: ${missing.join(', ')}.` : null,
    courseError: draft ? courseError(draft) : null,
    // «Para»: only when there is something to choose.
    forOptions: active.length ? [{ value: PORPHYRIA, label: `Mi porfiria (${profileLabel(type)})` }, ...active.map((c) => ({ value: c.id, label: c.name }))] : null,
    forDots: { [PORPHYRIA]: PORPHYRIA_DOT, ...Object.fromEntries(active.map((c) => [c.id, dotOf(c.color)])) } as Record<string, string>,
    forValue: draft?.forCondition ?? PORPHYRIA,
    setFor: (value: string) => set({ forCondition: value === PORPHYRIA ? null : value }),
    when: WHEN,
    plans: PLANS,
    everyUnits: EVERY_UNITS.map((u) => ({ code: u.code, name: draft?.every === '1' ? u.one : u.many })),
    weekdays: WEEKDAYS.map((d) => ({ value: String(d), label: capital(weekdayLabel(d)).slice(0, 3), name: capital(weekdayLabel(d)) })),
    setTime: (index: number, typed: string) => draft && set({ times: draft.times.map((t, i) => (i === index ? typed : t)) }),
    addTime: () => draft && draft.times.length < MAX_TIMES && set({ times: [...draft.times, ''] }),
    removeTime: (index: number) => draft && set({ times: draft.times.filter((_, i) => i !== index) }),
    canAddTime: (draft?.times.length ?? 0) < MAX_TIMES,
    units: entries<DoseUnit>(UNIT_LABEL).map((u) => ({ code: u.value, name: u.label })),
    kinds: entries<TreatmentKind>(KIND_LABEL),
    routes: [{ code: NO_ROUTE, name: 'No sé' }, ...entries<Route>(ROUTE_LABEL).map((r) => ({ code: r.value, name: r.label }))],
    routeValue: draft?.route ?? NO_ROUTE,
    setRoute: (code: string) => set({ route: code === NO_ROUTE ? null : (code as Route) }),
    statuses: entries<TreatmentStatus>(STATUS_LABEL),
  };
}

export type TreatmentFormModel = ReturnType<typeof useTreatmentForm>;
