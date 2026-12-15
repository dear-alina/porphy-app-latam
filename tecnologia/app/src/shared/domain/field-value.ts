import type { FieldKind, FieldOption } from './profile';
import { urineShade } from './urine';

// How a value of the log is written, the same in the log, its history and the export: «7 de 10», «Sí», «Ámbar · medio».
export function valueText(field: { readonly kind: FieldKind; readonly options?: readonly FieldOption[] }, value: number | boolean | string | undefined): string {
  if (value === undefined) return '';
  if (field.kind === 'scale') return `${value} de 10`;
  if (field.kind === 'yes-no') return value === true ? 'Sí' : 'No';
  if (field.kind === 'urine') return urineShade(Number(value))?.name ?? '';
  if (field.kind === 'minutes') return Number(value) === 0 ? 'Nada' : `${value} min`;
  return field.options?.find((o) => o.code === value)?.label ?? String(value);
}
