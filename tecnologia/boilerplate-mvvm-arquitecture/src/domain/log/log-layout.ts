// The nine types and two families are data from the content package, not code (RNF-17).
export type PorphyriaType = 'AIP' | 'VP' | 'HCP' | 'ADP' | 'PCT' | 'CEP' | 'HEP' | 'EPP' | 'XLP' | 'hepatic-general' | 'cutaneous-general';

export type FieldKind = 'scale' | 'yes-no' | 'text';

export type LogField = {
  readonly code: string;
  readonly label: string;
  readonly kind: FieldKind;
  readonly isPain?: boolean;
};

export type OwnField = { readonly code: string; readonly label: string; readonly kind: FieldKind; readonly archived: boolean };

export type LogLayout = { readonly fields: readonly LogField[]; readonly painCode: string | null };

// Fields of the type, as the content package sends them, followed by the person's own active fields (RF-16, RF-17).
export function logLayout(type: PorphyriaType, typeFields: readonly LogField[], ownFields: readonly OwnField[]): LogLayout {
  const own = ownFields.filter((f) => !f.archived).map(({ code, label, kind }) => ({ code, label, kind }));
  const fields = [...typeFields, ...own.filter((o) => !typeFields.some((t) => t.code === o.code))];
  return { fields, painCode: typeFields.find((f) => f.isPain)?.code ?? null };
}
