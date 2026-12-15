import type { Family, PorphyriaType } from './profile';

// The shapes of what the content package brings besides the log (RNF-17): the information by type, the videos,
// the hemin guide, the drug list, the events and the links. The screens write none of it.

// Who a text, a video or an event is for: a type or a family («hepatic» covers AIP, VP, HCP, ADP and the hepatic
// family without a diagnosis).
export type Audience = Exclude<PorphyriaType, 'hepatic-general' | 'cutaneous-general'> | Family;

export type TriggerIcon = 'drugs' | 'fasting' | 'hormones' | 'alcohol' | 'stress' | 'smoking' | 'sun' | 'light' | 'iron' | 'hepatitis';
export type Trigger = { readonly icon: TriggerIcon; readonly label: string };

// One approved text, with where it comes from and when it was reviewed (RF-11).
export type InfoText = {
  readonly id: string;
  readonly title: string;
  readonly body: string;
  readonly types: readonly Audience[];
  readonly source: string;
  readonly reviewedAt: string; // YYYY-MM-DD
  readonly version: string;
};

// The header of «Mi porfiria» and its texts. Without a diagnosis `abbr` and `gene` are null and `general` is true.
export type TypeInfo = {
  readonly familyLabel: string; // «Aguda hepática», «Cutánea», «Aguda y cutánea»
  readonly name: string;
  readonly abbr: string | null;
  readonly gene: string | null;
  readonly summary: string;
  readonly general: boolean;
  readonly triggers: readonly Trigger[];
  readonly texts: readonly InfoText[];
  readonly version: string;
};

// `url` is fixed and carries no data of the person (RF-44).
export type VideoItem = {
  readonly id: string;
  readonly title: string;
  readonly durationSeconds: number;
  readonly url: string;
  readonly posterUrl: string | null;
  readonly captionsUrl: string | null;
  readonly types: readonly Audience[];
  readonly source: string;
};

// The published preparation of hemin, for the medical team (RF-29). It never says whether to give it (RNF-07).
export type HeminGuide = {
  readonly title: string;
  readonly subtitle: string;
  readonly intro: string;
  readonly sections: readonly { readonly title: string; readonly items: readonly string[] }[];
  readonly source: string;
  readonly reviewedAt: string;
  readonly version: string;
};

// The Porphyria Drug List as it is published (RF-30): the class is the list's, never the app's.
// `tone` only picks the card's tint; the class always shows its own name.
export type DrugClass = { readonly code: string; readonly name: string; readonly explanation: string; readonly tone: 'safe' | 'caution' | 'unsafe' };
export type DrugEntry = { readonly name: string; readonly brands: readonly string[]; readonly group: string; readonly classCode: string };
export type DrugList = {
  readonly version: string; // «2026-12»
  readonly versionLabel: string; // «diciembre de 2026», what the person reads
  readonly phrasesVersion: string;
  readonly source: string;
  readonly listUrl: string;
  readonly classes: readonly DrugClass[];
  readonly entries: readonly DrugEntry[];
};

// An UPA event (RF-31). `startsAt` is an instant; the screen shows it in the phone's zone.
export type CommunityEvent = {
  readonly id: string;
  readonly name: string;
  readonly startsAt: string; // ISO 8601 with its offset
  readonly durationMinutes: number;
  readonly online: boolean;
  readonly audience: 'all' | Audience;
};

// Fixed addresses of porfiria.lat (RF-33): the library, the specialists, the site and the page of each type or family.
export type ContentLinks = { readonly library: string; readonly specialists: string; readonly site: string; readonly byType: Readonly<Record<PorphyriaType, string>> };

const HEPATIC: readonly PorphyriaType[] = ['AIP', 'VP', 'HCP', 'ADP', 'hepatic-general'];

export function familyOfType(type: PorphyriaType): Family {
  return HEPATIC.includes(type) ? 'hepatic' : 'cutaneous';
}

export const isFamilyOnly = (type: PorphyriaType): boolean => type === 'hepatic-general' || type === 'cutaneous-general';

// Is something declared for `audience` meant for this person? A person without a diagnosis only gets what is
// declared for the family; a diagnosed one gets her type's and her family's.
export function isFor(audience: readonly Audience[], type: PorphyriaType): boolean {
  if (type === 'hepatic-general') return audience.includes('hepatic');
  if (type === 'cutaneous-general') return audience.includes('cutaneous');
  return audience.includes(type) || audience.includes(familyOfType(type));
}

// Stricter: only what names the type itself (or the family, without a diagnosis). «Mi porfiria» uses it, so a
// diagnosed person never reads the family's general texts.
export function declares(audience: readonly Audience[], type: PorphyriaType): boolean {
  if (isFamilyOnly(type)) return isFor(audience, type);
  return audience.some((a) => a === type);
}
