import type { LogField, PorphyriaType } from '@/domain/log/log-layout';
import { SYNTHETIC_FIELDS } from '../synthetic/content';
import type { ContentRepository } from './content-repository';

// Stand-in for the signed package until the content console publishes one.
export function createMemoryContentRepository(fields: Record<PorphyriaType, readonly LogField[]> = SYNTHETIC_FIELDS): ContentRepository {
  return { fieldsFor: (type) => fields[type] };
}
