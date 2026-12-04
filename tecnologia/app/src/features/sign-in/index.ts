import { useSyncExternalStore } from 'react';
import { useServices } from '@/platform/use-services';

// What the routes and other features may use from sign-in.
export { CompleteSignInScreen } from './complete-sign-in-screen';
export { emailLinkRoute } from './email-link-route';
export { SignInScreen } from './sign-in-screen';

// Whether someone is signed in on this phone; the root layout guards the routes with it.
export function useSignedIn(): boolean {
  const { session } = useServices();
  return useSyncExternalStore(session.subscribe, session.current) !== null;
}
