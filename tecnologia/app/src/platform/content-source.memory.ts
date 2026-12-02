import type { LogField, PorphyriaType } from '@/shared/domain/profile';
import type { ContentSource } from './content-source';
import { SYNTHETIC_FIELDS } from './synthetic/content';

// Stand-in for the signed package until the publishing tool produces one.
export function createMemoryContentSource(fields: Record<PorphyriaType, readonly LogField[]> = SYNTHETIC_FIELDS): ContentSource {
  return { fieldsFor: (type) => fields[type] };
}
