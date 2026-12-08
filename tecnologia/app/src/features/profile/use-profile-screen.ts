import { useState } from 'react';
import { createPatientProfileStore, createProfileStore, useProfileState } from '@/features/access-profile';
import { useServices } from '@/platform/use-services';
import { profileTypeOf, type PorphyriaType } from '@/shared/domain/profile';
import { LIGHT_EFFECT_TEXT, TYPE_GROUPS, choiceLabel, lightEffectOf, porphyriaFor } from './change-type';
import { typeLabel } from './type-label';

// The «Perfil» tab: the name, the type card with «Cambiar», and signing out. The rest of the profile
// editing arrives with G5.
export function useProfileScreen() {
  const { session, localDb, keyValue } = useServices();
  const uid = session.current()?.uid ?? null;
  const state = useProfileState(uid);
  const [signingOut, setSigningOut] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [picked, setPicked] = useState<PorphyriaType | null>(null);
  const [saved, setSaved] = useState<PorphyriaType | null>(null);
  const profile = state.status === 'ready' || state.status === 'terms-outdated' ? state.profile : null;
  const current = profile ? profileTypeOf(profile.porphyria) : null;

  return {
    name: profile ? `${profile.givenNames} ${profile.familyNames}`.trim() : null,
    type: profile ? typeLabel(profile.porphyria) : null,
    signingOut,
    // The confirmation after saving, with what changes with today's light.
    confirmation: saved && saved === current ? LIGHT_EFFECT_TEXT[lightEffectOf(saved)] : null,
    sheetOpen,
    groups: TYPE_GROUPS.map((g) => ({ title: g.title, items: g.items.map((code) => ({ code, label: choiceLabel(code), on: code === picked })) })),
    canSave: picked !== null && picked !== current,
    openSheet: () => {
      setPicked(current);
      setSaved(null);
      setSheetOpen(true);
    },
    closeSheet: () => setSheetOpen(false),
    pick: (code: PorphyriaType) => setPicked(code),
    // The profile is written on the phone at once and uploads like onboarding's. Logged days are not
    // touched: home, the log and the light observe the type and adapt without a restart.
    save: () => {
      if (!profile || !uid || !picked || picked === current) return;
      createPatientProfileStore(localDb, uid).save({ ...profile, porphyria: porphyriaFor(picked) });
      createProfileStore(keyValue).setType(picked);
      setSaved(picked);
      setSheetOpen(false);
    },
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
