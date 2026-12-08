import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { useServices } from '@/platform/use-services';
import { profileTypeOf, type PatientProfile, type Profile } from '@/shared/domain/profile';
import { createPatientProfileStore } from './patient-profile-store';
import { createProfileStore } from './profile-store';

export { createPatientProfileStore } from './patient-profile-store';
export { createProfileStore } from './profile-store';

// What other features may use from access-profile. A type change (RF-04) re-renders whoever uses it.
export function useProfile(): Profile {
  const { keyValue } = useServices();
  const store = useMemo(() => createProfileStore(keyValue), [keyValue]);
  return useSyncExternalStore(store.subscribe, store.read);
}

// Where the person stands: the profile document is being read, it does not exist yet (onboarding), the
// accepted terms are an older version, or everything is ready.
export type ProfileState =
  | { status: 'loading' }
  | { status: 'missing' }
  | { status: 'terms-outdated'; profile: PatientProfile }
  | { status: 'ready'; profile: PatientProfile };

export function useProfileState(uid: string | null): ProfileState {
  const { localDb, keyValue, content } = useServices();
  // The state remembers which account it belongs to: after switching accounts it reads as loading.
  const [entry, setEntry] = useState<{ uid: string; state: ProfileState } | null>(null);
  const currentVersion = content.legalTexts().version;

  useEffect(() => {
    if (!uid) return;
    const types = createProfileStore(keyValue);
    const set = (state: ProfileState) => setEntry({ uid, state });
    return createPatientProfileStore(localDb, uid).observe(
      (profile) => {
        if (!profile) return set({ status: 'missing' });
        types.setType(profileTypeOf(profile.porphyria));
        set(profile.termsAccepted.version === currentVersion ? { status: 'ready', profile } : { status: 'terms-outdated', profile });
      },
      () => set({ status: 'missing' }),
    );
  }, [uid, localDb, keyValue, currentVersion]);

  return uid && entry?.uid === uid ? entry.state : { status: 'loading' };
}
