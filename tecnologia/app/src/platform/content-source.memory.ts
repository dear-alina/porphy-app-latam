import type { CountryProfile, LegalTexts } from '@/shared/domain/country';
import type { LogField, PorphyriaType } from '@/shared/domain/profile';
import type { ContentSource } from './content-source';
import { SYNTHETIC_FIELDS } from './synthetic/content';
import { PERU, PROVISIONAL_LEGAL_TEXTS } from './synthetic/country';

// Stand-in for the signed package until the publishing tool produces one.
export function createMemoryContentSource(
  opts: { fields?: Record<PorphyriaType, readonly LogField[]>; country?: CountryProfile; legal?: LegalTexts } = {},
): ContentSource {
  const fields = opts.fields ?? SYNTHETIC_FIELDS;
  const country = opts.country ?? PERU;
  const legal = opts.legal ?? PROVISIONAL_LEGAL_TEXTS;
  return { fieldsFor: (type) => fields[type], country: () => country, legalTexts: () => legal };
}
