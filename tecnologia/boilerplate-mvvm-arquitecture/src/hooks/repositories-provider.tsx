import { useMemo, type ReactNode } from 'react';
import { createNativeDayRepository, createNativeProfileRepository } from '@/data/native-stores';
import { createMemoryContentRepository } from '@/data/repositories/content-repository.memory';
import { createMemoryDayRepository } from '@/data/repositories/day-repository.memory';
import { createMemoryOwnFieldRepository } from '@/data/repositories/own-field-repository';
import { createMemoryProfileRepository } from '@/data/repositories/profile-repository';
import { RepositoriesContext, type Repositories } from './repositories';

type Props = {
  uid: string;
  // false in tests and previews: only the in-memory doubles, even on a device.
  native?: boolean;
  // Tests pass their doubles here; the app never does.
  override?: Partial<Repositories>;
  children: ReactNode;
};

// Composition root: the only place that chooses the concrete implementations.
export function RepositoriesProvider({ uid, native = true, override, children }: Props) {
  const repos = useMemo<Repositories>(
    () => ({
      days: (native && createNativeDayRepository(uid)) || createMemoryDayRepository(), // Firestore, or the double
      content: createMemoryContentRepository(), // until the console publishes the signed package (ADR-004)
      ownFields: createMemoryOwnFieldRepository(),
      profile: (native && createNativeProfileRepository()) || createMemoryProfileRepository(), // MMKV, or the double
      ...override,
    }),
    [uid, native, override],
  );
  return <RepositoriesContext.Provider value={repos}>{children}</RepositoriesContext.Provider>;
}
