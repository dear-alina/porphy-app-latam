import { createContext, useContext } from 'react';
import type { Clock } from './clock';
import type { CloudSync } from './cloud-sync';
import type { ContentSource } from './content-source';
import type { KeyValue } from './key-value';
import type { LightSource } from './light-source';
import type { LocalDb } from './local-db';
import type { Location } from './location';
import type { Session } from './session';

// The injection contract: interfaces only. ViewModels import this file, never services.tsx.
export type Services = {
  mode: 'native' | 'demo'; // demo: in-memory doubles, nothing survives closing the app
  localDb: LocalDb;
  cloudSync: CloudSync;
  keyValue: KeyValue;
  content: ContentSource;
  session: Session;
  clock: Clock;
  location: Location;
  light: LightSource;
};

export const ServicesContext = createContext<Services | null>(null);

export function useServices(): Services {
  const services = useContext(ServicesContext);
  if (!services) throw new Error('ServicesProvider is not mounted');
  return services;
}
