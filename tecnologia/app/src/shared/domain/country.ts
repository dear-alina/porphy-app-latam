// What changes from one country to another comes from its country profile, not from code (ADR-007).
// It travels with the content package; until that exists, the in-memory content source provides Peru.

// One level of the territorial division (department, province, district in Peru), with its official code.
export type Division = {
  readonly code: string;
  readonly name: string;
  readonly children?: readonly Division[];
};

export type CountryProfile = {
  readonly code: string; // ISO 3166-1 alpha-2
  readonly name: string;
  readonly adultAge: number; // accounts are for adults (RF-06)
  readonly levels: readonly string[]; // the names of the division levels, from the top
  readonly requiredLevels: number; // how many levels, from the top, onboarding requires (2 in Peru: the district is optional)
  readonly divisions: readonly Division[];
  // The numbers to call in an emergency (RF-27): the medical one, and the others the country has.
  readonly emergency: { readonly medical: EmergencyNumber; readonly others: readonly EmergencyNumber[] };
};

export type EmergencyNumber = { readonly label: string; readonly number: string };

// The privacy policy and terms the person accepts during onboarding (RF-48).
export type LegalTexts = {
  readonly version: string; // the identifier saved when the person accepts
  readonly versionLabel: string; // what the person reads, e.g. «provisional · diciembre de 2026»
  readonly privacy: string;
  readonly terms: string;
};
