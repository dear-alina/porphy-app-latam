import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { useProfileState } from '@/features/access-profile';
import { useUpdateRequired } from '@/features/app-update';
import { useSignedIn } from '@/features/sign-in';
import { useServices } from '@/platform/use-services';

// Route only: the entry point, reachable in every state, sends each person where they belong. The
// protected groups in _layout.tsx still decide what else can be reached.
export default function Index() {
  const signedIn = useSignedIn();
  const { session } = useServices();
  const profile = useProfileState(signedIn ? (session.current()?.uid ?? null) : null);
  const updateRequired = useUpdateRequired();
  const href = updateRequired
    ? '/update-required'
    : !signedIn
      ? '/sign-in'
      : profile.status === 'loading'
        ? null
        : profile.status === 'missing'
          ? '/onboarding'
          : profile.status === 'terms-outdated'
            ? '/renew-terms'
            : '/home';
  // An effect and not <Redirect>: when the session ends the app falls back to this entry, and since expo-router 58.1
  // a Redirect shown there no longer jumps (its focus effect never runs).
  const router = useRouter();
  useEffect(() => {
    if (href) router.replace(href);
  }, [href, router]);
  return null;
}
