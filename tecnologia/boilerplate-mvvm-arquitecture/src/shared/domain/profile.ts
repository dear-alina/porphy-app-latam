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
