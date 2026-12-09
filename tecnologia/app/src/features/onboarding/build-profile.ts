import type { PatientProfile, Porphyria } from '@/shared/domain/profile';
import { parseBirthDate } from '@/shared/domain/birth-date';
import type { OnboardingDraft } from './draft';

// The profile document from a complete draft. Only called once both steps have nothing missing.
export function buildProfile(
  draft: OnboardingDraft,
  ctx: { country: string; today: string; termsVersion: string; now: number; cloudCopy: boolean },
): PatientProfile {
  const birthDate = parseBirthDate(draft.birthDate, ctx.today);
  if (!birthDate || !draft.sex || draft.diagnosed === null) throw new Error('The onboarding draft is incomplete');
  let porphyria: Porphyria;
  if (draft.diagnosed) {
    if (!draft.type) throw new Error('The onboarding draft is incomplete');
    porphyria = { diagnosed: true, type: draft.type, year: draft.yearUnknown ? null : Number(draft.year), tests: [...draft.tests] };
  } else {
    if (!draft.family) throw new Error('The onboarding draft is incomplete');
    porphyria = { diagnosed: false, family: draft.family };
  }
  return {
    givenNames: draft.givenNames.trim(),
    familyNames: draft.familyNames.trim(),
    birthDate,
    sex: draft.sex,
    country: ctx.country,
    divisions: [...draft.divisions],
    porphyria,
    otherConditions: draft.hasOtherConditions ? draft.otherConditions.map((c) => c.trim()).filter(Boolean) : [],
    termsAccepted: { version: ctx.termsVersion, at: ctx.now },
    cloudCopyAuthorizedAt: ctx.cloudCopy ? ctx.now : null,
  };
}
