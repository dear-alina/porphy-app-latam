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
};
