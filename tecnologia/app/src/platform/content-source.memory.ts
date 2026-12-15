import { declares, type CommunityEvent, type DrugList } from '@/shared/domain/content';
import type { CountryProfile, LegalTexts } from '@/shared/domain/country';
import type { PorphyriaType, TypeLog } from '@/shared/domain/profile';
import type { ContentSource } from './content-source';
import { SYNTHETIC_LOGS } from './synthetic/content';
import { PERU, PROVISIONAL_LEGAL_TEXTS } from './synthetic/country';
import { CONTENT_VERSION, DRUG_LIST, EVENTS, HEMIN_GUIDE, INFO_TEXTS, LINKS, TYPE_HEADERS, VIDEOS } from './synthetic/library';

// The hemin guide exists only where hemin is used: the acute types with a confirmed diagnosis (RF-29).
const CONFIRMED_ACUTE: readonly PorphyriaType[] = ['AIP', 'VP', 'HCP', 'ADP'];

// Stand-in for the signed package until the publishing tool produces one.
export function createMemoryContentSource(
  opts: { logs?: Record<PorphyriaType, TypeLog>; country?: CountryProfile; legal?: LegalTexts; drugList?: DrugList; events?: readonly CommunityEvent[] } = {},
): ContentSource {
  const logs = opts.logs ?? SYNTHETIC_LOGS;
  const country = opts.country ?? PERU;
  const legal = opts.legal ?? PROVISIONAL_LEGAL_TEXTS;
  const drugList = opts.drugList ?? DRUG_LIST;
  const events = opts.events ?? EVENTS;
  const codes = new Set(
    Object.values(logs).flatMap((log) => [...(log.light ?? []), ...log.skin, ...log.symptoms, ...log.mood].map((f) => f.code)),
  );
  const symptomFields = Object.values(logs).flatMap((log) => [...log.skin, ...log.symptoms, ...log.suggestions]);
  const symptomCodes = new Set(symptomFields.map((f) => f.code));
  const painCodes = new Set(symptomFields.filter((f) => f.pain).map((f) => f.code));
  return {
    logFor: (type) => logs[type],
    allLogCodes: () => codes,
    allSymptomCodes: () => symptomCodes,
    country: () => country,
    legalTexts: () => legal,
    typeInfo: (type) => ({
      ...TYPE_HEADERS[type],
      general: type === 'hepatic-general' || type === 'cutaneous-general',
      texts: INFO_TEXTS.filter((t) => declares(t.types, type)),
      version: CONTENT_VERSION,
    }),
    videos: (type) => VIDEOS.filter((v) => declares(v.types, type)),
    heminGuide: (type) => (CONFIRMED_ACUTE.includes(type) ? HEMIN_GUIDE : null),
    drugList: () => drugList,
    events: () => events,
    links: () => LINKS,
    pain: () => painCodes,
  };
}
