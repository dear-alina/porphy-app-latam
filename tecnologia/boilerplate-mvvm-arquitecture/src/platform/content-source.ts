import type { LogField, PorphyriaType } from '@/shared/domain/profile';

// Read side of the signed content package, already downloaded to the phone (ADR-004).
// The phone has no operation to write content.
export type ContentSource = {
  fieldsFor(type: PorphyriaType): readonly LogField[];
};
