import type { KeyValue } from '@/platform/key-value';
import type { DocMeta, LocalDb, ServerResult, Unsubscribe } from '@/platform/local-db';
import { isLogged, normalizeDay, type DailyEntry, type LocalDate, type StoredEntry } from './daily-entry';

// The document also says when and on which phone it changed, so the newest phone wins (RNF-14).
type StoredDay = StoredEntry & { updatedAt: number; deviceId: string };

export type Reconciled = 'none' | 'accepted' | 'rejected';

// `period` and `notes` arrived with the full log: a day saved before them reads as without them.
function toEntry(stored: StoredDay): DailyEntry {
  return normalizeDay(stored);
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

  // The date is the id: saving the same day twice leaves one day (ADR-001).
  const save = (day: DailyEntry): Promise<ServerResult> => {
    const stored: StoredDay = { ...day, updatedAt: now(), deviceId };
    kv.set(journal(day.entryDate), stored); // in case the app closes before uploading
    return db.set(path(day.entryDate), stored).server;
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
    // Every saved day, for the calendar, the chosen day's line and a field's history. A year is about 365
    // small documents in the cache, so it is observed whole.
    observeAll(listener: (days: readonly DailyEntry[]) => void, onError: (error: Error) => void): Unsubscribe {
      return db.observeCollection<StoredDay>(days, (docs) => listener([...docs.values()].map(toEntry)), onError);
    },
    // «Borrar con todo su historial»: every saved day that has the code is saved again without it. Reads the
    // collection once; works without network, the writes upload with the copy in the cloud.
    removeValueEverywhere(code: string): Promise<number> {
      return new Promise((resolve, reject) => {
        let done = false;
        let unsubscribe: Unsubscribe | null = null;
        const stop = () => {
          if (unsubscribe) unsubscribe();
        };
        unsubscribe = db.observeCollection<StoredDay>(
          days,
          (docs) => {
            if (done) return;
            done = true;
            let changed = 0;
            for (const stored of docs.values()) {
              if (!(code in stored.values)) continue;
              const values = { ...stored.values };
              delete values[code];
              void save({ ...toEntry(stored), values });
              changed += 1;
            }
            setTimeout(stop, 0); // the first snapshot can arrive before observeCollection returns
            resolve(changed);
          },
          (error) => {
            done = true;
            setTimeout(stop, 0);
            reject(error);
          },
        );
        if (done) stop();
      });
    },
    save,
    clear(date: LocalDate): Promise<ServerResult> {
      kv.remove(journal(date));
      return db.remove(path(date)).server; // "Undo" on a day that did not exist
    },
  };
}

export type DayStore = ReturnType<typeof createDayStore>;
