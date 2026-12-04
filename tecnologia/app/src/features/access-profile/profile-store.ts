import type { KeyValue } from '@/platform/key-value';
import type { Unsubscribe } from '@/platform/local-db';
import type { OwnField, PorphyriaType, Profile } from '@/shared/domain/profile';

export const TYPE_KEY = 'profile.type';
const OWN_FIELDS_KEY = 'profile.ownFields';

// A copy of the profile's type on the phone, for the synchronous reads of useProfile. It is written from
// the profile document; screens that read it are behind the onboarding guard, so it always exists there.
export function createProfileStore(kv: KeyValue) {
  let cached: { key: string; value: Profile } | null = null;
  return {
    // Returns the same object while nothing changed, as useSyncExternalStore requires.
    read(): Profile {
      const type = kv.get<PorphyriaType>(TYPE_KEY);
      if (!type) throw new Error('The profile is not ready: this screen must be behind the onboarding guard');
      const value: Profile = { type, ownFields: kv.get<OwnField[]>(OWN_FIELDS_KEY) ?? [] };
      const key = JSON.stringify(value);
      if (cached?.key !== key) cached = { key, value };
      return cached.value;
    },
    setType(type: PorphyriaType) {
      if (kv.get<PorphyriaType>(TYPE_KEY) !== type) kv.set(TYPE_KEY, type);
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
