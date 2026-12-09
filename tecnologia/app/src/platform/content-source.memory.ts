import type { CountryProfile, LegalTexts } from '@/shared/domain/country';
import type { PorphyriaType, TypeLog } from '@/shared/domain/profile';
import type { ContentSource } from './content-source';
import { SYNTHETIC_LOGS } from './synthetic/content';
import { PERU, PROVISIONAL_LEGAL_TEXTS } from './synthetic/country';

// Stand-in for the signed package until the publishing tool produces one.
export function createMemoryContentSource(
  opts: { logs?: Record<PorphyriaType, TypeLog>; country?: CountryProfile; legal?: LegalTexts } = {},
): ContentSource {
  const logs = opts.logs ?? SYNTHETIC_LOGS;
  const country = opts.country ?? PERU;
  const legal = opts.legal ?? PROVISIONAL_LEGAL_TEXTS;
  const codes = new Set(
    Object.values(logs).flatMap((log) => [...(log.light ?? []), ...log.skin, ...log.symptoms, ...log.mood].map((f) => f.code)),
  );
  const symptomCodes = new Set(
    Object.values(logs).flatMap((log) => [...log.skin, ...log.symptoms, ...log.suggestions].map((f) => f.code)),
  );
  return { logFor: (type) => logs[type], allLogCodes: () => codes, allSymptomCodes: () => symptomCodes, country: () => country, legalTexts: () => legal };
}
