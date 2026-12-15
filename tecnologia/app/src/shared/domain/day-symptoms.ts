import type { FieldKind, FieldOption } from './profile';
import { urineShade } from './urine';

// What was noted on a day, named as the person sees it, for the emergency card and the home's bubble: never the
// mood, the notes nor the period.
export type SymptomField = { readonly code: string; readonly label: string; readonly kind: FieldKind; readonly options?: readonly FieldOption[] };
type Day = { readonly values: Readonly<Record<string, number | boolean | string>>; readonly conditions: Readonly<Record<string, 'none' | 'some'>> };

// One symptom: «Dolor abdominal 7», «Cansancio», «Color de la orina: ámbar · medio». A «No» says nothing.
function symptomText(field: SymptomField, value: number | boolean | string): string | null {
  if (field.kind === 'scale') return `${field.label} ${value}`;
  if (field.kind === 'yes-no') return value === true ? field.label : null;
  if (field.kind === 'urine') {
    const shade = typeof value === 'number' ? urineShade(value) : null;
    return shade ? `${field.label}: ${shade.name}` : null;
  }
  const option = field.options?.find((o) => o.code === String(value));
  return `${field.label}: ${option?.label ?? value}`;
}

export function namedSymptoms(day: Day, fields: readonly SymptomField[], conditions: readonly { readonly id: string; readonly name: string }[]): string[] {
  const symptoms = fields.flatMap((f) => {
    const value = day.values[f.code];
    const text = value === undefined ? null : symptomText(f, value);
    return text ? [text] : [];
  });
  // Another condition with «Sí, algunos» is named; its own symptoms are already above.
  const others = conditions.filter((c) => day.conditions[c.id] === 'some').map((c) => c.name);
  return [...symptoms, ...others.filter((name) => !symptoms.some((s) => s.startsWith(name)))];
}
