import { createContext, useContext } from 'react';
import type { ContentRepository } from '@/data/repositories/content-repository';
import type { DayRepository } from '@/data/repositories/day-repository';
import type { OwnFieldRepository } from '@/data/repositories/own-field-repository';
import type { ProfileRepository } from '@/data/repositories/profile-repository';

// The injection contract: interfaces only. ViewModels import this file, never the provider.
export type Repositories = {
  days: DayRepository;
  content: ContentRepository;
  ownFields: OwnFieldRepository;
  profile: ProfileRepository;
};

export const RepositoriesContext = createContext<Repositories | null>(null);

export function useRepositories(): Repositories {
  const repos = useContext(RepositoriesContext);
  if (!repos) throw new Error('RepositoriesProvider is not mounted');
  return repos;
}
