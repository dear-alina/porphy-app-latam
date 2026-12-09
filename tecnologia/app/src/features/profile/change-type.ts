import { ACUTE_TYPES, CUTANEOUS_TYPES, type Porphyria, type PorphyriaType } from '@/shared/domain/profile';
import { typeLabel } from './type-label';

// The list «Cambiar» opens, step 1 of the sheet (board «I2 · ajustado a Material 3», 09-12-2026): the nine types
// grouped as in onboarding, and the two families without a diagnosis, each with its full name.
export const TYPE_GROUPS: readonly { readonly title: string; readonly items: readonly PorphyriaType[] }[] = [
  { title: 'Con diagnóstico · agudas', items: ACUTE_TYPES },
  { title: 'Con diagnóstico · cutáneas', items: CUTANEOUS_TYPES },
  { title: 'Sin diagnóstico', items: ['hepatic-general', 'cutaneous-general'] },
];

// The new porphyria for a chosen type or family. The year and the tests of the earlier diagnosis do not
// belong to another type, so they start empty; editing the diagnosis arrives with G5.
export function porphyriaFor(choice: PorphyriaType): Porphyria {
  if (choice === 'hepatic-general') return { diagnosed: false, family: 'hepatic' };
  if (choice === 'cutaneous-general') return { diagnosed: false, family: 'cutaneous' };
  return { diagnosed: true, type: choice, year: null, tests: [] };
}

export function choiceLabel(choice: PorphyriaType): string {
  return typeLabel(porphyriaFor(choice));
}
