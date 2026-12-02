import { useMemo, useSyncExternalStore } from 'react';
import { useServices } from '@/platform/use-services';
import type { Profile } from '@/shared/domain/profile';
import { createProfileStore } from './profile-store';

// What other features may use from access-profile. A type change (RF-04) re-renders whoever uses it.
export function useProfile(): Profile {
  const { keyValue } = useServices();
  const store = useMemo(() => createProfileStore(keyValue), [keyValue]);
  return useSyncExternalStore(store.subscribe, store.read);
}
