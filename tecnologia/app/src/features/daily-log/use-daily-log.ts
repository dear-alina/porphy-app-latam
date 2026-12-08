import { useEffect, useMemo, useState } from 'react';
import { useProfile } from '@/features/access-profile'; // another feature, only through its index
import { useServices } from '@/platform/use-services'; // contracts, never adapters
import type { LogField, OwnField } from '@/shared/domain/profile';
import {
  emptyDay,
  isLogged,
  markNoSymptoms,
  withErOrHospital,
  withMood,
  withPeriod,
  withSymptoms,
  withValue,
  type DailyEntry,
  type FieldValue,
  type LocalDate,
} from './daily-entry';
import { dayLevel } from './day-level';
import { createDayStore } from './day-store';
import { createDraftStore } from './draft-store';
import { ownFieldsOn } from './own-field-store';
import { saveStatus } from './save-status';
import { useOwnFields } from './use-own-fields';

// A field on the screen: the type's, or one of hers (`own`), which opens its sheet and says «Mío».
export type ShownField = LogField & { readonly own?: OwnField };

const asShown = (f: OwnField): ShownField => ({ code: f.code, label: f.label, kind: f.kind, own: f });

export function useDailyLog(date: LocalDate) {
  const { localDb, keyValue, content, session, clock, cloudSync } = useServices();
  const { type } = useProfile(); // a type change (from Perfil) re-renders the log with the new fields
  const days = useMemo(() => createDayStore(localDb, keyValue, session.uid(), session.deviceId(), clock.now), [localDb, keyValue, session, clock]);
  const drafts = useMemo(() => createDraftStore(keyValue), [keyValue]);
  const own = useOwnFields();

  // What is saved, and the state of its upload, belong to one date: after choosing another day they read
  // as empty until its snapshot arrives.
  const [snapshot, setSnapshot] = useState<{ date: LocalDate; day: DailyEntry | null; pendingUpload: boolean } | null>(null);
  const [rejectedOn, setRejectedOn] = useState<LocalDate | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [beforeNoSymptoms, setBeforeNoSymptoms] = useState<{ date: LocalDate; day: DailyEntry | null } | null>(null);
  // The draft lives in KeyValue, one per date, so changing day never loses what was written (RNF-14).
  const [draftVersion, setDraftVersion] = useState(0);
  const draft = useMemo(() => drafts.load(date), [drafts, date, draftVersion]); // eslint-disable-line react-hooks/exhaustive-deps -- draftVersion re-reads it

  const keepAsDraft = (day: DailyEntry) => {
    drafts.save(day.entryDate, day);
    setDraftVersion((v) => v + 1);
  };
  const dropDraft = (on: LocalDate) => {
    drafts.clear(on);
    setDraftVersion((v) => v + 1);
  };

  // The snapshot updates what is saved; the person's draft is never touched.
  useEffect(
    () =>
      days.observeDay(
        date,
        (day, meta, reconciled) => {
          setSnapshot({ date, day, pendingUpload: meta.pendingUpload });
          setLoadFailed(false);
          if (reconciled.result === 'rejected' && reconciled.written) {
            keepAsDraft(reconciled.written); // rejected while the app was closed: back to the draft
            setRejectedOn(date);
          }
        },
        () => setLoadFailed(true),
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- keepAsDraft only uses stable setters and `drafts`
    [days, drafts, date],
  );

  const saved = snapshot?.date === date ? snapshot.day : null;
  const pendingUpload = snapshot?.date === date && snapshot.pendingUpload;
  const rejected = rejectedOn === date;
  const current = draft ?? saved ?? emptyDay(date);

  const log = useMemo(() => content.logFor(type), [content, type]);
  const layout = useMemo(() => {
    const mine = own.fields ?? [];
    const has = new Set(mine.filter((f) => !f.archived).map((f) => f.code));
    return {
      light: log.light,
      skin: log.skin as readonly ShownField[],
      symptoms: [...log.symptoms, ...ownFieldsOn(mine, date, 'symptoms').map(asShown)] as readonly ShownField[],
      mood: [...log.mood, ...ownFieldsOn(mine, date, 'mood').map(asShown)] as readonly ShownField[],
      suggestions: log.suggestions.filter((f) => !has.has(f.code)),
      pain: log.pain,
    };
  }, [log, own.fields, date]);
  const notSymptoms = useMemo(() => new Set([...(log.light ?? []), ...layout.mood].map((f) => f.code)), [log, layout.mood]);

  const edit = (next: DailyEntry) => {
    setRejectedOn(null);
    keepAsDraft(next);
  };

  // Values of fields that no longer exist anywhere (an own field deleted with its history) are left out.
  // Fields of another type stay: a type change does not erase what was logged (spec «Campos según el tipo»).
  const clean = (day: DailyEntry): DailyEntry => {
    if (own.fields === null) return day;
    const known = new Set([...content.allLogCodes(), ...own.fields.map((f) => f.code)]);
    const values = Object.fromEntries(Object.entries(day.values).filter(([code]) => known.has(code)));
    return Object.keys(values).length === Object.keys(day.values).length ? day : { ...day, values };
  };

  const persist = (day: DailyEntry) => {
    const on = day.entryDate;
    setRejectedOn(null);
    dropDraft(on);
    void days.save(clean(day)).then((result) => {
      if (result === 'rejected') {
        keepAsDraft(day); // the day goes back to the draft to try again
        setRejectedOn(on);
      }
    });
  };

  return {
    date,
    type,
    layout,
    ownFields: own.fields,
    ownFieldStore: own.store,
    day: current,
    level: dayLevel(saved),
    status: saveStatus(saved, draft, pendingUpload, rejected, cloudSync.isEnabled()),
    loadFailed,
    logged: saved !== null && isLogged(saved), // the day is saved with an answer (the home's «Registrado hoy.»)
    canUndoNoSymptoms: beforeNoSymptoms?.date === date,
    setValue: (code: string, value: FieldValue | null) => edit(withValue(current, code, value, !notSymptoms.has(code))),
    setMood: (mood: number | null) => edit(withMood(current, mood)),
    setSymptoms: (answer: 'none' | 'some') => edit(withSymptoms(current, answer)),
    setPeriod: (period: boolean) => edit(withPeriod(current, period)),
    setErOrHospital: (er: boolean, hospital: boolean) => edit(withErOrHospital(current, er, hospital)),
    // The home's one tap: saves at once, with «Deshacer» (RF-12).
    noSymptoms: () => {
      setBeforeNoSymptoms({ date, day: saved }); // so "Undo" leaves the day as it was
      persist(markNoSymptoms(current));
    },
    undoNoSymptoms: () => {
      if (beforeNoSymptoms?.date !== date) return;
      if (beforeNoSymptoms.day) persist(beforeNoSymptoms.day);
      else {
        dropDraft(date);
        void days.clear(date);
      }
      setBeforeNoSymptoms(null);
    },
    save: () => persist(current),
    // «Borrar con todo su historial»: the value leaves every saved day, then the field goes.
    deleteOwnField: async (field: OwnField) => {
      await days.removeValueEverywhere(field.code);
      own.store.remove(field);
      if (draft && field.code in draft.values) keepAsDraft(withValue(draft, field.code, null, false));
    },
  };
}

export type DailyLogViewModel = ReturnType<typeof useDailyLog>;
