import type { KeyValue } from './key-value';

// Test double. Pass the same instance to a remounted ViewModel to simulate the app reopening.
export function createMemoryKeyValue(seed: Record<string, unknown> = {}): KeyValue {
  const values = new Map<string, string>(Object.entries(seed).map(([k, v]) => [k, JSON.stringify(v)]));
  const listeners = new Set<{ key: string; fn: () => void }>();
  const notify = (key: string) => {
    for (const l of listeners) if (l.key === key) l.fn();
  };
  return {
    get<T>(key: string) {
      const raw = values.get(key);
      return raw === undefined ? null : (JSON.parse(raw) as T);
    },
    set(key, value) {
      values.set(key, JSON.stringify(value));
      notify(key);
    },
    remove(key) {
      values.delete(key);
      notify(key);
    },
    clearAll(keep) {
      for (const key of [...values.keys()]) {
        if (keep.includes(key)) continue;
        values.delete(key);
        notify(key);
      }
    },
    subscribe(key, fn) {
      const entry = { key, fn };
      listeners.add(entry);
      return () => listeners.delete(entry);
    },
  };
}
