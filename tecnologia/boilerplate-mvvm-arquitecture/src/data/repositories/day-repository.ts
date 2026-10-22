import type { DailyEntry, LocalDate } from '@/domain/log/daily-entry';

export type Unsubscribe = () => void;
export type SnapshotMeta = { pendingUpload: boolean };

export type DayRepository = {
  observeDay(date: LocalDate, listener: (day: DailyEntry | null, meta: SnapshotMeta) => void): Unsubscribe;
  observeDays(listener: (days: ReadonlyMap<LocalDate, DailyEntry>) => void): Unsubscribe;
  saveDay(day: DailyEntry): void; // never waits for the network
  clearDay(date: LocalDate): void; // "Undo" uses it when there was nothing before
};
