import type { KeyValue } from '@/platform/key-value';
import type { DocMeta, LocalDb, ServerResult, Unsubscribe } from '@/platform/local-db';
import { isLogged, type DailyEntry, type LocalDate } from './daily-entry';

// The document also says when and on which phone it changed, so the newest phone wins (RNF-14).
type StoredDay = DailyEntry & { updatedAt: number; deviceId: string };

export type Reconciled = 'none' | 'accepted' | 'rejected';

function toEntry({ entryDate, symptoms, values, mood, erVisit, hospitalStay }: StoredDay): DailyEntry {
  return { entryDate, symptoms, values, mood, erVisit, hospitalStay };
}

export function createDayStore(db: LocalDb, kv: KeyValue, uid: string, deviceId: string, now: () => number) {
  const days = `patients/${uid}/days`;
  const path = (date: LocalDate) => `${days}/${date}`;
  const journal = (date: LocalDate) => `journal.days.${date}`;

  // After a restart the write's promise is lost: the journal tells whether the server kept what was written.
  const reconcile = (date: LocalDate, stored: StoredDay | null, meta: DocMeta): { result: Reconciled; written: DailyEntry | null } => {
    const written = kv.get<StoredDay>(journal(date));
    if (!written || meta.pendingUpload || meta.fromCache) return { result: 'none', written: null };
    kv.remove(journal(date));
    const kept = stored !== null && stored.updatedAt === written.updatedAt && stored.deviceId === written.deviceId;
    return { result: kept ? 'accepted' : 'rejected', written: toEntry(written) };
  };

  return {
    observeDay(
      date: LocalDate,
      listener: (day: DailyEntry | null, meta: DocMeta, reconciled: { result: Reconciled; written: DailyEntry | null }) => void,
      onError: (error: Error) => void,
    ): Unsubscribe {
      return db.observeDoc<StoredDay>(path(date), (stored, meta) => listener(stored ? toEntry(stored) : null, meta, reconcile(date, stored, meta)), onError);
    },
    // How many days have something saved, «Sin síntomas» included. Never a count of days without symptoms
    // or a streak (RNF-20): only the total of days logged.
    observeLoggedCount(listener: (count: number) => void, onError: (error: Error) => void): Unsubscribe {
      return db.observeCollection<StoredDay>(
        days,
        (docs) => listener([...docs.values()].filter((day) => isLogged(toEntry(day))).length),
        onError,
      );
    },
    // The date is the id: saving the same day twice leaves one day (ADR-001).
    save(day: DailyEntry): Promise<ServerResult> {
      const stored: StoredDay = { ...day, updatedAt: now(), deviceId };
      kv.set(journal(day.entryDate), stored); // in case the app closes before uploading
      return db.set(path(day.entryDate), stored).server;
    },
    clear(date: LocalDate): Promise<ServerResult> {
      kv.remove(journal(date));
      return db.remove(path(date)).server; // "Undo" on a day that did not exist
    },
  };
}

export type DayStore = ReturnType<typeof createDayStore>;
