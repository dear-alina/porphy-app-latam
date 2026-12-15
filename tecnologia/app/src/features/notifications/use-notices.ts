import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { useProfile } from '@/features/access-profile';
import { todayLocal, useOwnFields } from '@/features/daily-log';
import type { NotificationPermission } from '@/platform/local-notifications';
import { useServices } from '@/platform/use-services';
import { parseTime } from '@/shared/domain/clock-time';
import { alertDays, alertSentence, alertTitle, DAYS_RANGE, VALUE_RANGE } from './log-alert';
import { countText, shownPlan, type NoticePrefs } from './plan';
import { useLogAlerts } from './use-log-alerts';
import { usePlan, usePrefs } from './use-plan';

const SWITCHES: readonly { id: Exclude<keyof NoticePrefs, 'dailyTime'>; label: string; line: string }[] = [
  { id: 'treatments', label: 'Recordatorios de tratamiento', line: 'Las tomas y los recordatorios que pones tú' },
  { id: 'stillTaking', label: 'Preguntarme si sigo con un tratamiento', line: 'Una vez, si pasa un mes sin tomas' },
  { id: 'daily', label: 'Recordarme registrar el día', line: 'A la hora que elijas' },
  { id: 'events', label: 'Eventos a los que me apunté', line: 'Antes de un evento al que te apuntaste' },
];

const shownTime = (time: string) => time.replace(/^0/, '');
type Draft = { readonly field: string | null; readonly value: number; readonly days: number };
const NEW: Draft = { field: null, value: 5, days: 4 };

// «Mis avisos»: the switches, what is scheduled, and the notices about the log.
export function useNotices() {
  const { notifications, content, clock } = useServices();
  const { type } = useProfile();
  const { prefs, change } = usePrefs();
  const plan = usePlan();
  const { fields: ownFields } = useOwnFields();
  const { store, alerts } = useLogAlerts();

  const [permission, setPermission] = useState<NotificationPermission | null>(null);
  const read = useCallback(() => void notifications.permission().then(setPermission), [notifications]);
  useEffect(() => {
    read();
    // Back from the phone's settings.
    const sub = AppState.addEventListener('change', (state) => state === 'active' && read());
    return () => sub.remove();
  }, [read]);
  // Asked the first time something needs a notice, never on opening the app.
  const need = () => void notifications.permission().then((p) => (p === 'undetermined' ? notifications.requestPermission().then(setPermission) : setPermission(p)));

  const [time, setTime] = useState(shownTime(prefs.dailyTime));
  const days = shownPlan(plan ?? [], todayLocal(new Date(clock.now())));

  const log = content.logFor(type);
  const scales = [...log.skin, ...log.symptoms, ...log.suggestions, ...(ownFields ?? []).filter((f) => f.block !== 'mood' && !f.archived)].filter((f) => f.kind === 'scale');
  const fields = [...new Map(scales.map((f) => [f.code, f.label])).entries()].map(([code, label]) => ({ code, label }));
  const [draft, setDraft] = useState<Draft | null>(null);
  const chosen = draft && fields.find((f) => f.code === draft.field);

  return {
    switches: SWITCHES.map((s) => ({
      id: s.id,
      label: s.label,
      line: s.id === 'daily' && prefs.daily ? `Cada día a las ${shownTime(prefs.dailyTime)}` : s.line,
      on: prefs[s.id],
      turn: (on: boolean) => {
        change({ [s.id]: on });
        if (on) need();
      },
    })),
    dailyTime: prefs.daily
      ? {
          typed: time,
          type: (typed: string) => {
            setTime(typed);
            const whole = parseTime(typed);
            if (whole) change({ dailyTime: whole });
          },
        }
      : null,
    denied: permission === 'denied',
    openSettings: () => void notifications.openSettings(),
    days,
    count: countText(days.reduce((n, d) => n + d.items.length, 0)),
    alerts: (alerts ?? []).map((a) => ({
      id: a.id,
      title: alertTitle(a),
      line: alertDays(a),
      on: a.on,
      turn: (on: boolean) => {
        store.turn(a, on);
        if (on) need();
      },
      remove: () => store.remove(a),
    })),
    canAdd: fields.length > 0,
    draft: draft && {
      fields: fields.map((f) => ({ value: f.code, label: f.label })),
      field: draft.field,
      value: draft.value,
      days: draft.days,
      valueRange: VALUE_RANGE,
      daysRange: DAYS_RANGE,
      sentence: chosen ? alertSentence({ label: chosen.label, value: draft.value, days: draft.days }) : null,
      setField: (field: string) => setDraft({ ...draft, field }),
      setValue: (value: number) => setDraft({ ...draft, value }),
      setDays: (next: number) => setDraft({ ...draft, days: next }),
      save: () => {
        if (!chosen) return;
        store.add({ fieldCode: chosen.code, label: chosen.label, value: draft.value, days: draft.days });
        setDraft(null);
        need();
      },
    },
    startDraft: () => setDraft(NEW),
    closeDraft: () => setDraft(null),
  };
}
