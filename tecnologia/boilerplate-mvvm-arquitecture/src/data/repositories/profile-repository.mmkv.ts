import { createMMKV } from 'react-native-mmkv';
import type { PorphyriaType } from '@/domain/log/log-layout';
import type { ProfileRepository } from './profile-repository';

const TYPE_KEY = 'profile.type';

export function createMmkvProfileRepository(fallback: PorphyriaType = 'AIP'): ProfileRepository {
  const storage = createMMKV({ id: 'preferences' });
  return {
    currentType: () => (storage.getString(TYPE_KEY) as PorphyriaType | undefined) ?? fallback,
    setType(type) {
      storage.set(TYPE_KEY, type);
    },
  };
}
