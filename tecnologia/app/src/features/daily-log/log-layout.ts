import type { LogField, OwnField, PorphyriaType } from '@/shared/domain/profile';

export type LogLayout = { readonly fields: readonly LogField[]; readonly painCode: string | null };

// Fields of the type, as the content package sends them, followed by the person's own active fields (RF-16, RF-17).
export function logLayout(type: PorphyriaType, typeFields: readonly LogField[], ownFields: readonly OwnField[]): LogLayout {
  void type; // the package already filtered by type; kept for readability of the call site
  const own = ownFields.filter((f) => !f.archived).map(({ code, label, kind }) => ({ code, label, kind }));
  const fields = [...typeFields, ...own.filter((o) => !typeFields.some((t) => t.code === o.code))];
  return { fields, painCode: typeFields.find((f) => f.isPain)?.code ?? null };
}
