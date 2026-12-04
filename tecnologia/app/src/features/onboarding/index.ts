import { useMemo, useSyncExternalStore } from 'react';
import { useServices } from '@/platform/use-services';
import { createOnboardingDraftStore } from './onboarding-draft-store';

// What the routes may use from onboarding.
export { AboutYouScreen } from './about-you-screen';
export { AcceptTermsScreen } from './accept-terms-screen';
export { YourPorphyriaScreen } from './your-porphyria-screen';

// The step where the person left onboarding, to retake it there.
export function useOnboardingStep() {
  const { keyValue } = useServices();
  const store = useMemo(() => createOnboardingDraftStore(keyValue), [keyValue]);
  return useSyncExternalStore(store.subscribe, store.read).step;
}
