import type { CommunityEvent, ContentLinks, DrugList, HeminGuide, TypeInfo, VideoItem } from '@/shared/domain/content';
import type { CountryProfile, LegalTexts } from '@/shared/domain/country';
import type { PorphyriaType, TypeLog } from '@/shared/domain/profile';

// Read side of the signed content package, already downloaded to the phone (ADR-004).
// The phone has no operation to write content.
export type ContentSource = {
  logFor(type: PorphyriaType): TypeLog; // what the log asks this type (RF-16)
  // The codes of the fields of every type, suggestions aside: a value under one of them is kept on a day
  // even after the person changes type.
  allLogCodes(): ReadonlySet<string>;
  // The symptom fields of every type (skin, symptoms and suggestions; not the light nor the mood): they give a
  // day its colour, so a day keeps it after a type change (RF-19).
  allSymptomCodes(): ReadonlySet<string>;
  country(): CountryProfile; // the country profile (ADR-007)
  legalTexts(): LegalTexts; // the privacy policy and terms in force (RF-48)
  // The header and the texts approved for this type, and only those (RF-11). Without a diagnosis, the family's.
  typeInfo(type: PorphyriaType): TypeInfo;
  videos(type: PorphyriaType): readonly VideoItem[]; // the videos of the type, or of the family without a diagnosis (RF-44)
  // The preparation of hemin, only for AIP, VP, HCP and ADP; null for every other type and for the families.
  heminGuide(type: PorphyriaType): HeminGuide | null;
  drugList(): DrugList; // the Porphyria Drug List kept on the phone (RF-30)
  events(): readonly CommunityEvent[]; // every event; the screen keeps the ones the person can see (RF-31)
  links(): ContentLinks; // porfiria.lat's library, specialists and type pages (RF-33)
  pain(): ReadonlySet<string>; // the codes of the pain fields of every type (CU-04 4b)
};
