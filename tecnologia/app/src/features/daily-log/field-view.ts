import { dayMonthLabel } from '@/shared/domain/date-label';
import { valueText } from '@/shared/domain/field-value';
import type { FieldKind, FieldOption } from '@/shared/domain/profile';
import { URINE_FAMILIES, URINE_SHADES, urineIndex, urineShade } from '@/shared/domain/urine';
import type { HistoryEntry } from './field-history';

// How the screen writes a value, and the urine palette it draws. Pure: the screen gets them through its
// ViewModel.
export { valueText };

// «3 de diciembre · 2 de 10», a row of a field's history.
export function historyRows(field: { kind: FieldKind; options?: readonly FieldOption[] }, history: readonly HistoryEntry[]): { key: string; text: string }[] {
  return history.map((h) => ({ key: h.date, text: `${dayMonthLabel(h.date)} · ${valueText(field, h.value)}` }));
}

export const URINE = { families: URINE_FAMILIES, shades: URINE_SHADES, index: urineIndex, shade: urineShade };
