import type { DiagnosedType, DiagnosisTest, Family, Sex } from '@/shared/domain/profile';

export type OnboardingStep = 'about-you' | 'your-porphyria' | 'terms';
export type Role = 'patient' | 'caregiver';

// What the person has answered so far, saved on the phone at every change (retake onboarding).
export type OnboardingDraft = {
  readonly step: OnboardingStep;
  readonly role: Role | null;
  readonly givenNames: string;
  readonly familyNames: string;
  readonly birthDate: string; // as typed, DD/MM/AAAA
  readonly sex: Sex | null;
  readonly divisions: readonly string[]; // one official code per level, from the top
  readonly diagnosed: boolean | null;
  readonly type: DiagnosedType | null;
  readonly year: string; // as typed, 4 digits
  readonly yearUnknown: boolean;
  readonly tests: readonly DiagnosisTest[];
  readonly family: Family | null;
  readonly hasOtherConditions: boolean | null;
  readonly otherConditions: readonly string[];
};

export const EMPTY_DRAFT: OnboardingDraft = {
  step: 'about-you',
  role: null,
  givenNames: '',
  familyNames: '',
  birthDate: '',
  sex: null,
  divisions: [],
  diagnosed: null,
  type: null,
  year: '',
  yearUnknown: false,
  tests: [],
  family: null,
  hasOtherConditions: null,
  otherConditions: [],
};
