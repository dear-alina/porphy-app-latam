import type { KeyValue } from '@/platform/key-value';
import type { Unsubscribe } from '@/platform/local-db';
import type { OwnField, PorphyriaType, Profile } from '@/shared/domain/profile';

const TYPE_KEY = 'profile.type';
const OWN_FIELDS_KEY = 'profile.ownFields';

// The profile lives on the phone; until onboarding exists, the synthetic default is AIP.
export function createProfileStore(kv: KeyValue) {
  let cached: { key: string; value: Profile } | null = null;
  return {
    // Returns the same object while nothing changed, as useSyncExternalStore requires.
    read(): Profile {
      const value: Profile = { type: kv.get<PorphyriaType>(TYPE_KEY) ?? 'AIP', ownFields: kv.get<OwnField[]>(OWN_FIELDS_KEY) ?? [] };
      const key = JSON.stringify(value);
      if (cached?.key !== key) cached = { key, value };
      return cached.value;
    },
    setType(type: PorphyriaType) {
      kv.set(TYPE_KEY, type);
    },
    subscribe(listener: () => void): Unsubscribe {
      const a = kv.subscribe(TYPE_KEY, listener);
      const b = kv.subscribe(OWN_FIELDS_KEY, listener);
      return () => {
        a();
        b();
      };
    },
  };
}
