import type { PorphyriaType } from '@/shared/domain/profile';

// How the person's porphyria is named beside their treatments: its letters, or the family without a diagnosis.
export function profileLabel(type: PorphyriaType): string {
  return type === 'cutaneous-general' ? 'cutánea' : type === 'hepatic-general' ? 'aguda' : type;
}
