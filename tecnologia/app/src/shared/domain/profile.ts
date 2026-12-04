// The nine types and two families are data from the content package, not code (RNF-17).
export type PorphyriaType = 'AIP' | 'VP' | 'HCP' | 'ADP' | 'PCT' | 'CEP' | 'HEP' | 'EPP' | 'XLP' | 'hepatic-general' | 'cutaneous-general';

export const ALL_PROFILES: readonly PorphyriaType[] = ['AIP', 'VP', 'HCP', 'ADP', 'PCT', 'CEP', 'HEP', 'EPP', 'XLP', 'hepatic-general', 'cutaneous-general'];

export type FieldKind = 'scale' | 'yes-no' | 'text';

// A log field as the content package sends it.
export type LogField = {
  readonly code: string;
  readonly label: string;
  readonly kind: FieldKind;
  readonly isPain?: boolean;
};

// A field the person created (RF-17).
export type OwnField = { readonly code: string; readonly label: string; readonly kind: FieldKind; readonly archived: boolean };

export type Profile = { readonly type: PorphyriaType; readonly ownFields: readonly OwnField[] };

// The nine types and the two families a person without a diagnosis can choose (RF-02, RF-03).
export type DiagnosedType = Exclude<PorphyriaType, 'hepatic-general' | 'cutaneous-general'>;
export const ACUTE_TYPES: readonly DiagnosedType[] = ['AIP', 'VP', 'HCP', 'ADP'];
export const CUTANEOUS_TYPES: readonly DiagnosedType[] = ['PCT', 'CEP', 'HEP', 'EPP', 'XLP'];
export type Family = 'hepatic' | 'cutaneous';

export type Sex = 'female' | 'male' | 'undisclosed';
export type DiagnosisTest = 'biochemical' | 'genetic';

export type Porphyria =
  | { readonly diagnosed: true; readonly type: DiagnosedType; readonly year: number | null; readonly tests: readonly DiagnosisTest[] }
  | { readonly diagnosed: false; readonly family: Family };

// The patient's profile document, written once at the end of onboarding (patients/{uid}). Blood type,
// allergies and surgeries are asked by the emergency card the first time it opens (D160 of the prototype).
export type PatientProfile = {
  readonly givenNames: string;
  readonly familyNames: string;
  readonly birthDate: string; // YYYY-MM-DD, local date
  readonly sex: Sex;
  readonly country: string; // ISO 3166-1 alpha-2
  readonly divisions: readonly string[]; // official codes, from the top level down
  readonly porphyria: Porphyria;
  readonly otherConditions: readonly string[];
  readonly termsAccepted: { readonly version: string; readonly at: number };
  readonly cloudCopyAuthorizedAt: number | null; // null: everything stays on the phone (EQ-02)
};

// The profile the app adapts to: the confirmed type, or the general family without a diagnosis.
export function profileTypeOf(porphyria: Porphyria): PorphyriaType {
  if (porphyria.diagnosed) return porphyria.type;
  return porphyria.family === 'hepatic' ? 'hepatic-general' : 'cutaneous-general';
}
