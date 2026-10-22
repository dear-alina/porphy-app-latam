import type { PorphyriaType } from '@/domain/log/log-layout';

// Local preferences that never leave the phone.
export type ProfileRepository = {
  currentType(): PorphyriaType;
  setType(type: PorphyriaType): void;
};

export function createMemoryProfileRepository(initial: PorphyriaType = 'AIP'): ProfileRepository {
  let type = initial;
  return {
    currentType: () => type,
    setType(next) {
      type = next;
    },
  };
}
