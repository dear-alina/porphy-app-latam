import type { Unsubscribe } from './local-db';

// Contract for small values that stay on the phone: drafts, the pending-write journal, preferences.
export type KeyValue = {
  get<T>(key: string): T | null;
  set<T>(key: string, value: T): void;
  remove(key: string): void;
  subscribe(key: string, listener: () => void): Unsubscribe;
  // Removes every value except the keys in `keep`. Used when the account is deleted or the session closed.
  clearAll(keep: readonly string[]): void;
};
