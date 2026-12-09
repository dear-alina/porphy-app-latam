import { useMemo, useSyncExternalStore } from 'react';
import { todayLocal } from '@/features/daily-log'; // another feature, only through its index
import { useServices } from '@/platform/use-services';
import type { Division } from '@/shared/domain/country';
import type { Sex } from '@/shared/domain/profile';
import { formatBirthDateInput } from '@/shared/domain/birth-date';
import type { Role } from './draft';
import { aboutYouStatus, missingLine } from './missing';
import { createOnboardingDraftStore } from './onboarding-draft-store';

// «Sobre ti»: who the app is for (RF-05) and the personal data with the country's division (RF-06).
export function useAboutYou() {
  const { keyValue, content, clock, session } = useServices();
  const store = useMemo(() => createOnboardingDraftStore(keyValue), [keyValue]);
  const draft = useSyncExternalStore(store.subscribe, store.read);
  const country = content.country();
  const today = todayLocal(new Date(clock.now()));
  const status = aboutYouStatus(draft, country, today);

  // Chained lists: each level offers the children of the one chosen above it.
  const levels = country.levels.map((label, i) => {
    let options: readonly Division[] = country.divisions;
    for (let up = 0; up < i; up++) options = options.find((d) => d.code === draft.divisions[up])?.children ?? [];
    return { label, options, value: draft.divisions[i] ?? null, enabled: i === 0 || !!draft.divisions[i - 1], required: i < country.requiredLevels };
  });

  return {
    draft,
    levels,
    // The account the person just entered with, shown once at the top (never stored in the profile).
    signedInAs: session.current()?.email ?? null,
    adultAge: country.adultAge,
    stop: status.stop,
    missing: status.missing,
    missingLine: missingLine(status.missing),
    canContinue: status.stop === null && status.missing.length === 0,
    setRole: (role: Role) => store.update({ role }),
    setGivenNames: (givenNames: string) => store.update({ givenNames }),
    setFamilyNames: (familyNames: string) => store.update({ familyNames }),
    setBirthDate: (typed: string) => store.update({ birthDate: formatBirthDateInput(typed) }),
    setSex: (sex: Sex) => store.update({ sex }),
    // Changing a level empties the ones below it.
    setDivision: (level: number, code: string) => store.update({ divisions: [...draft.divisions.slice(0, level), code] }),
    // Returns whether the person can go on to «Tu porfiria».
    continue: () => {
      if (status.stop !== null || status.missing.length > 0) return false;
      store.update({ step: 'your-porphyria' });
      return true;
    },
  };
}

export type AboutYouViewModel = ReturnType<typeof useAboutYou>;
