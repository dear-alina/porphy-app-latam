import type { DailyEntry, LocalDate } from '@/domain/log/daily-entry';
import type { DayRepository, SnapshotMeta } from './day-repository';

export type MemoryDayRepository = DayRepository & {
  goOnline(): void; // uploads pending writes, as Firestore does when the network comes back
};

// Test double: same contract, starts offline, synthetic data only, nothing survives a restart (RNF-10).
export function createMemoryDayRepository(seed: readonly DailyEntry[] = []): MemoryDayRepository {
  const days = new Map<LocalDate, DailyEntry>(seed.map((d) => [d.entryDate, d]));
  const pending = new Set<LocalDate>();
  const dayListeners = new Set<{ date: LocalDate; fn: (day: DailyEntry | null, meta: SnapshotMeta) => void }>();
  const allListeners = new Set<(days: ReadonlyMap<LocalDate, DailyEntry>) => void>();

  const emit = (date: LocalDate) => {
    for (const l of dayListeners) if (l.date === date) l.fn(days.get(date) ?? null, { pendingUpload: pending.has(date) });
    for (const fn of allListeners) fn(new Map(days));
  };

  return {
    observeDay(date, listener) {
      const entry = { date, fn: listener };
      dayListeners.add(entry);
      listener(days.get(date) ?? null, { pendingUpload: pending.has(date) });
      return () => dayListeners.delete(entry);
    },
    observeDays(listener) {
      allListeners.add(listener);
      listener(new Map(days));
      return () => allListeners.delete(listener);
    },
    saveDay(day) {
      days.set(day.entryDate, day);
      pending.add(day.entryDate);
      emit(day.entryDate);
    },
    clearDay(date) {
      days.delete(date);
      pending.add(date);
      emit(date);
    },
    goOnline() {
      const dates = [...pending];
      pending.clear();
      dates.forEach(emit);
    },
  };
}
