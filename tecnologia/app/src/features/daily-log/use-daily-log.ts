import { useEffect, useMemo, useState } from 'react';
import { useProfile } from '@/features/access-profile'; // another feature, only through its index
import { useServices } from '@/platform/use-services'; // contracts, never adapters
import { emptyDay, isLogged, markNoSymptoms, withMood, withValue, type DailyEntry, type FieldValue, type LocalDate } from './daily-entry';
import { dayLevel } from './day-level';
import { createDayStore } from './day-store';
import { createDraftStore } from './draft-store';
import { logLayout } from './log-layout';
import { saveStatus } from './save-status';

export function useDailyLog(date: LocalDate) {
  const { localDb, keyValue, content, session, clock, cloudSync } = useServices();
  const profile = useProfile();
  const days = useMemo(() => createDayStore(localDb, keyValue, session.uid(), session.deviceId(), clock.now), [localDb, keyValue, session, clock]);
  const drafts = useMemo(() => createDraftStore(keyValue), [keyValue]);

  const [saved, setSaved] = useState<DailyEntry | null>(null);
  const [pendingUpload, setPendingUpload] = useState(false);
  const [draft, setDraft] = useState<DailyEntry | null>(() => drafts.load(date)); // null: no changes of her own
  const [rejected, setRejected] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [beforeNoSymptoms, setBeforeNoSymptoms] = useState<DailyEntry | null | undefined>(undefined);

  const keepAsDraft = (day: DailyEntry) => {
    setDraft(day);
    drafts.save(date, day);
  };

  // The snapshot updates what is saved; the person's draft is never touched.
  useEffect(
    () =>
      days.observeDay(
        date,
        (day, meta, reconciled) => {
          setSaved(day);
          setPendingUpload(meta.pendingUpload);
          setLoadFailed(false);
          if (reconciled.result === 'rejected' && reconciled.written) {
            keepAsDraft(reconciled.written); // rejected while the app was closed: back to the draft
            setRejected(true);
          }
        },
        () => setLoadFailed(true),
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- keepAsDraft only uses stable setters and `drafts`
    [days, drafts, date],
  );

  const current = draft ?? saved ?? emptyDay(date);
  const layout = useMemo(() => logLayout(profile.type, content.fieldsFor(profile.type), profile.ownFields), [profile, content]);

  const edit = (next: DailyEntry) => {
    setRejected(false);
    keepAsDraft(next);
  };

  const persist = (day: DailyEntry) => {
    setRejected(false);
    setDraft(null);
    drafts.clear(date);
    void days.save(day).then((result) => {
      if (result === 'rejected') {
        keepAsDraft(day); // the day goes back to the draft to try again
        setRejected(true);
      }
    });
  };

  return {
    type: profile.type,
    layout,
    day: current,
    level: dayLevel(saved, layout.painCode),
    status: saveStatus(saved, draft, pendingUpload, rejected, cloudSync.isEnabled()),
    loadFailed,
    logged: saved !== null && isLogged(saved), // the day is saved with an answer (the home's «Registrado hoy.»)
    canUndoNoSymptoms: beforeNoSymptoms !== undefined,
    setValue: (code: string, value: FieldValue | null) => edit(withValue(current, code, value)),
    setMood: (mood: number | null) => edit(withMood(current, mood)),
    noSymptoms: () => {
      setBeforeNoSymptoms(saved); // so "Undo" leaves the day as it was (RF-12)
      persist(markNoSymptoms(current));
    },
    undoNoSymptoms: () => {
      if (beforeNoSymptoms === undefined) return;
      if (beforeNoSymptoms) persist(beforeNoSymptoms);
      else {
        setDraft(null);
        drafts.clear(date);
        void days.clear(date);
      }
      setBeforeNoSymptoms(undefined);
    },
    save: () => persist(current),
  };
}

export type DailyLogViewModel = ReturnType<typeof useDailyLog>;
