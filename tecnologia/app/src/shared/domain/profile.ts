// The nine types and two families are data from the content package, not code (RNF-17).
export type PorphyriaType = 'AIP' | 'VP' | 'HCP' | 'ADP' | 'PCT' | 'CEP' | 'HEP' | 'EPP' | 'XLP' | 'hepatic-general' | 'cutaneous-general';

export const ALL_PROFILES: readonly PorphyriaType[] = ['AIP', 'VP', 'HCP', 'ADP', 'PCT', 'CEP', 'HEP', 'EPP', 'XLP', 'hepatic-general', 'cutaneous-general'];

// How a field is logged: 0 to 10, yes or no, one option out of a few, a urine color (0–19, see urine.ts)
// or minutes in the light (a few options and «Otro», which takes her own number).
export type FieldKind = 'scale' | 'yes-no' | 'pick' | 'urine' | 'minutes';

export type FieldOption = { readonly code: string; readonly label: string };

// A log field as the content package sends it. `pick` and `minutes` carry their options: a pick's code,
// or the minutes as text ('0', '15', ...), is what the day stores.
export type LogField = {
  readonly code: string;
  readonly label: string;
  readonly kind: FieldKind;
  readonly caption?: string; // a short line under the name
  readonly pain?: true; // a pain field: 6 or more today raises the emergency card on Home (CU-04 4b)
  readonly options?: readonly FieldOption[];
};

// A field the person created (RF-17), kept with the account in patients/{uid}/fields/{code}. `onlyDay`:
// shown only that day; `archived`: no longer asked, what was logged stays.
export type OwnField = {
  readonly code: string;
  readonly label: string;
  readonly kind: FieldKind;
  readonly block: 'symptoms' | 'mood' | 'condition';
  readonly conditionId?: string; // with block 'condition': the other condition it belongs to (RF-17)
  readonly onlyDay: string | null; // YYYY-MM-DD
  readonly archived: boolean;
  readonly createdAt: number;
};

// What the log asks a type, as the content package sends it (RF-16, RNF-17). `light` is null for the types
// without «Luz de hoy»; `pain` is the field that gives the day its color (RF-19).
// The words of a type for its skin lesions (RF-23): what they are called and what can be seen, never a
// score of how bad. The nouns are feminine («lesión», «reacción de ardor», «reacción de la piel»).
export type LesionWords = {
  readonly noun: string; // «lesión»
  readonly plural: string; // «lesiones»
  readonly signs: readonly FieldOption[];
  readonly causes: readonly FieldOption[];
};

export type TypeLog = {
  readonly light: readonly LogField[] | null;
  readonly skin: readonly LogField[]; // the «Piel» section; empty in the acute types
  readonly symptoms: readonly LogField[];
  readonly suggestions: readonly LogField[]; // «Sugeridos» in «Añadir un síntoma»
  readonly mood: readonly LogField[]; // under the faces, always in view
  readonly pain: { readonly code: string; readonly label: string } | null;
  readonly lesion: LesionWords | null; // null: the type has no skin lesions (the acute ones)
};

export type Profile = { readonly type: PorphyriaType };

// The nine types and the two families a person without a diagnosis can choose (RF-02, RF-03).
export type DiagnosedType = Exclude<PorphyriaType, 'hepatic-general' | 'cutaneous-general'>;
export const ACUTE_TYPES: readonly DiagnosedType[] = ['AIP', 'VP', 'HCP', 'ADP'];
export const CUTANEOUS_TYPES: readonly DiagnosedType[] = ['PCT', 'CEP', 'HEP', 'EPP', 'XLP'];
export type Family = 'hepatic' | 'cutaneous';

// The app offers «Femenino» and «Masculino»; 'undisclosed' stays only to read the profiles that already have it.
export type Sex = 'female' | 'male' | 'undisclosed';
export type DiagnosisTest = 'biochemical' | 'genetic';

export type Porphyria =
  | { readonly diagnosed: true; readonly type: DiagnosedType; readonly year: number | null; readonly tests: readonly DiagnosisTest[] }
  | { readonly diagnosed: false; readonly family: Family };

export type BloodType = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-' | 'unknown';

// A person to call, at most three (RF-10).
export type EmergencyContact = { readonly givenNames: string; readonly familyNames: string; readonly phone: string };

// «Para urgencias», all optional in this version. `hasAllergies` null: not answered; false: «No»; true: the
// list has at least one. Fixed units: cm and kg.
export type EmergencyInfo = {
  readonly bloodType: BloodType | null;
  readonly hasAllergies: boolean | null;
  readonly allergies: readonly string[];
  readonly heightCm: number | null;
  readonly weightKg: number | null;
  readonly contacts: readonly EmergencyContact[];
};

// `specialty` came later (decision 23): one saved before reads as without it.
export type Specialist = { readonly name: string; readonly phone: string; readonly specialty?: string };

// A past surgery: its name, and the month only with a year.
export type Surgery = { readonly name: string; readonly year: number | null; readonly month: number | null };

// The patient's profile document, written at the end of onboarding (patients/{uid}) and edited in «Mi perfil».
// What «Mi perfil» added is optional, so the profiles saved before it still read.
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
  readonly emergency?: EmergencyInfo;
  readonly specialist?: Specialist | null;
  readonly surgeries?: readonly Surgery[];
  readonly photoConsent?: { readonly version: string; readonly at: number } | null; // photos in the cloud
  readonly photoConsentRevokedAt?: number | null;
};

// The profile the app adapts to: the confirmed type, or the general family without a diagnosis.
export function profileTypeOf(porphyria: Porphyria): PorphyriaType {
  if (porphyria.diagnosed) return porphyria.type;
  return porphyria.family === 'hepatic' ? 'hepatic-general' : 'cutaneous-general';
}
