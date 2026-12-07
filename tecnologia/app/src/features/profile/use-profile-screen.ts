import { useState } from 'react';
import { useProfileState } from '@/features/access-profile';
import { useServices } from '@/platform/use-services';
import { typeLabel } from './type-label';

// The «Perfil» tab: the name, the type or family, and signing out. Editing arrives with its own change.
export function useProfileScreen() {
  const { session } = useServices();
  const state = useProfileState(session.current()?.uid ?? null);
  const [signingOut, setSigningOut] = useState(false);
  const profile = state.status === 'ready' || state.status === 'terms-outdated' ? state.profile : null;
  return {
    name: profile ? `${profile.givenNames} ${profile.familyNames}`.trim() : null,
    type: profile ? typeLabel(profile.porphyria) : null,
    signingOut,
    // The data on the phone stays: entering again with the same account finds it. The root guard
    // sends the person to sign-in as soon as the session ends.
    signOut: async () => {
      setSigningOut(true);
      try {
        await session.signOut();
      } finally {
        setSigningOut(false);
      }
    },
  };
}
