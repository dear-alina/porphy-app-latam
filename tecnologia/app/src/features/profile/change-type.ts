import { isLightType, showsUvIndex } from '@/shared/domain/light';
import { ACUTE_TYPES, CUTANEOUS_TYPES, type Porphyria, type PorphyriaType } from '@/shared/domain/profile';
import { typeLabel } from './type-label';

// The list «Cambiar» opens: the nine types grouped as in onboarding, and the two families without a diagnosis.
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

export type LightEffect = 'shows' | 'shows-without-index' | 'hidden';

// What changes with today's light after the type changes.
export function lightEffectOf(type: PorphyriaType): LightEffect {
  if (!isLightType(type)) return 'hidden';
  return showsUvIndex(type) ? 'shows' : 'shows-without-index';
}

export const LIGHT_EFFECT_TEXT: Record<LightEffect, string> = {
  shows: 'La Luz del día aparece en el Inicio, con el índice UV de tu zona.',
  'shows-without-index': 'La Luz del día aparece, sin índice ni nivel: explica por qué.',
  hidden: 'En el Inicio ya no aparece la Luz del día, y la app no pide tu ubicación.',
};
