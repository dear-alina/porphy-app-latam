import { ACUTE_TYPES, CUTANEOUS_TYPES, type Porphyria, type PorphyriaType } from '@/shared/domain/profile';
import { typeLabel } from './type-label';

// The chips «Cambiar» opens (I2, 09-12-2026): the nine types grouped as in onboarding, and the two families without
// a diagnosis, short enough to fit one screen with the question under them.
export const TYPE_GROUPS: readonly { readonly title: string; readonly items: readonly PorphyriaType[] }[] = [
  { title: 'Agudas', items: ACUTE_TYPES },
  { title: 'Cutáneas', items: CUTANEOUS_TYPES },
  { title: 'Sin diagnóstico', items: ['hepatic-general', 'cutaneous-general'] },
];

// A chip's words: the code («VP»), or «Aguda» and «Cutánea» for the families without a diagnosis.
export function shortLabel(choice: PorphyriaType): string {
  if (choice === 'hepatic-general') return 'Aguda';
  if (choice === 'cutaneous-general') return 'Cutánea';
  return choice;
}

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
