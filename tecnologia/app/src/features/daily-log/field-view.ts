import { dayMonthLabel } from '@/shared/domain/date-label';
import type { FieldKind, FieldOption } from '@/shared/domain/profile';
import { URINE_FAMILIES, URINE_SHADES, urineIndex, urineShade } from '@/shared/domain/urine';
import type { FieldValue } from './daily-entry';
import type { HistoryEntry } from './field-history';

// How the screen writes a value, and the urine palette it draws. Pure: the screen gets them through its
// ViewModel.
export function valueText(field: { kind: FieldKind; options?: readonly FieldOption[] }, value: FieldValue | undefined): string {
  if (value === undefined) return '';
  if (field.kind === 'scale') return `${value} de 10`;
  if (field.kind === 'yes-no') return value === true ? 'Sí' : 'No';
  if (field.kind === 'urine') return urineShade(Number(value))?.name ?? '';
  if (field.kind === 'minutes') return Number(value) === 0 ? 'Nada' : `${value} min`;
  return field.options?.find((o) => o.code === value)?.label ?? String(value);
}

// «3 de diciembre · 2 de 10», a row of a field's history.
export function historyRows(field: { kind: FieldKind; options?: readonly FieldOption[] }, history: readonly HistoryEntry[]): { key: string; text: string }[] {
  return history.map((h) => ({ key: h.date, text: `${dayMonthLabel(h.date)} · ${valueText(field, h.value)}` }));
}

export const URINE = { families: URINE_FAMILIES, shades: URINE_SHADES, index: urineIndex, shade: urineShade };
