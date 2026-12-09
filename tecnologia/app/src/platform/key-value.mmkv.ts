import { createMMKV } from 'react-native-mmkv';
import type { KeyValue } from './key-value';

export function createMmkvKeyValue(id = 'porphyapp'): KeyValue {
  const storage = createMMKV({ id });
  return {
    get<T>(key: string) {
      const raw = storage.getString(key);
      return raw === undefined ? null : (JSON.parse(raw) as T);
    },
    set(key, value) {
      storage.set(key, JSON.stringify(value));
    },
    remove(key) {
      storage.remove(key);
    },
    clearAll(keep) {
      for (const key of storage.getAllKeys()) if (!keep.includes(key)) storage.remove(key);
    },
    subscribe(key, listener) {
      const sub = storage.addOnValueChangedListener((changed) => {
        if (changed === key) listener();
      });
      return () => sub.remove();
    },
  };
}
