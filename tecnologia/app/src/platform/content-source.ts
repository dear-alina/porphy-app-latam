import type { CountryProfile, LegalTexts } from '@/shared/domain/country';
import type { LogField, PorphyriaType } from '@/shared/domain/profile';

// Read side of the signed content package, already downloaded to the phone (ADR-004).
// The phone has no operation to write content.
export type ContentSource = {
  fieldsFor(type: PorphyriaType): readonly LogField[];
  country(): CountryProfile; // the country profile (ADR-007)
  legalTexts(): LegalTexts; // the privacy policy and terms in force (RF-48)
};
