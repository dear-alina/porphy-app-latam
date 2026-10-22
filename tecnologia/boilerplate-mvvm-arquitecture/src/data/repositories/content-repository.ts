import type { LogField, PorphyriaType } from '@/domain/log/log-layout';

// Read side of the signed content package, already downloaded to the phone (ADR-004).
export type ContentRepository = {
  fieldsFor(type: PorphyriaType): readonly LogField[];
};
