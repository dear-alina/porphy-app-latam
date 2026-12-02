import type { KeyValue } from '@/platform/key-value';
import type { DailyEntry, LocalDate } from './daily-entry';

// The draft is saved while the person writes, so an interruption does not erase it (RNF-14).
export function createDraftStore(kv: KeyValue) {
  const key = (date: LocalDate) => `draft.days.${date}`;
  return {
    load: (date: LocalDate) => kv.get<DailyEntry>(key(date)),
    save: (date: LocalDate, day: DailyEntry) => kv.set(key(date), day),
    clear: (date: LocalDate) => kv.remove(key(date)),
  };
}
