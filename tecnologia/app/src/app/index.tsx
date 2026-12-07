import { Redirect } from 'expo-router';
import { useProfileState } from '@/features/access-profile';
import { useSignedIn } from '@/features/sign-in';
import { useServices } from '@/platform/use-services';

// Route only: the entry point, reachable in every state, sends each person where they belong. The
// protected groups in _layout.tsx still decide what else can be reached.
export default function Index() {
  const signedIn = useSignedIn();
  const { session } = useServices();
  const profile = useProfileState(signedIn ? (session.current()?.uid ?? null) : null);
  if (!signedIn) return <Redirect href="/sign-in" />;
  if (profile.status === 'loading') return null;
  if (profile.status === 'missing') return <Redirect href="/onboarding" />;
  if (profile.status === 'terms-outdated') return <Redirect href="/renew-terms" />;
  return <Redirect href="/home" />;
}
