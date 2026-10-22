import { useEffect, useMemo, useState } from 'react';
import { emptyDay, markNoSymptoms, withMood, withValue, type DailyEntry, type FieldValue, type LocalDate } from '@/domain/log/daily-entry';
import { dayLevel } from '@/domain/log/day-level';
import { logLayout } from '@/domain/log/log-layout';
import { saveState } from '@/domain/log/save-state';
import { useRepositories } from './repositories'; // the contract, never the provider

export function useLogViewModel(date: LocalDate) {
  const { days, content, ownFields, profile } = useRepositories(); // interfaces, not Firestore
  const type = profile.currentType();
  const [saved, setSaved] = useState<DailyEntry | null>(null);
  const [draft, setDraft] = useState<DailyEntry>(emptyDay(date));
  const [pendingUpload, setPendingUpload] = useState(false);
  const [beforeNoSymptoms, setBeforeNoSymptoms] = useState<DailyEntry | null | undefined>(undefined);

  useEffect(
    () =>
      days.observeDay(date, (day, meta) => {
        setSaved(day);
        setDraft(day ?? emptyDay(date));
        setPendingUpload(meta.pendingUpload);
      }),
    [days, date],
  );

  const layout = useMemo(() => logLayout(type, content.fieldsFor(type), ownFields.active()), [type, content, ownFields]);

  return {
    type,
    layout,
    draft,
    level: dayLevel(saved, layout.painCode),
    state: saveState(saved, draft),
    pendingUpload,
    canUndoNoSymptoms: beforeNoSymptoms !== undefined,
    setValue: (code: string, value: FieldValue | null) => setDraft((d) => withValue(d, code, value)),
    setMood: (mood: number | null) => setDraft((d) => withMood(d, mood)),
    noSymptoms: () => {
      setBeforeNoSymptoms(saved); // so "Undo" leaves the day as it was (RF-12)
      days.saveDay(markNoSymptoms(draft));
    },
    undoNoSymptoms: () => {
      if (beforeNoSymptoms === undefined) return;
      if (beforeNoSymptoms) days.saveDay(beforeNoSymptoms);
      else days.clearDay(date);
      setBeforeNoSymptoms(undefined);
    },
    save: () => days.saveDay(draft),
  };
}

export type LogViewModel = ReturnType<typeof useLogViewModel>;
