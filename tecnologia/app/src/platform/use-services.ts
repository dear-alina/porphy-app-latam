import { createContext, useContext } from 'react';
import type { AccountService } from './account-service';
import type { Camera } from './camera';
import type { Clock } from './clock';
import type { CloudSync } from './cloud-sync';
import type { ContentSource } from './content-source';
import type { Devices } from './devices';
import type { KeyValue } from './key-value';
import type { LightSource } from './light-source';
import type { LocalDb } from './local-db';
import type { Location } from './location';
import type { PhotoBackup } from './photo-backup';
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
  camera: Camera; // the camera inside the app and its photos (RF-22)
  account: AccountService; // deleting the account and closing other phones, on our own services (RF-08, RF-09)
  devices: Devices; // the phones with a session on the account (RF-08)
  photoBackup: PhotoBackup; // the encrypted copy of the photos, only with consent (RF-22)
};

export const ServicesContext = createContext<Services | null>(null);

export function useServices(): Services {
  const services = useContext(ServicesContext);
  if (!services) throw new Error('ServicesProvider is not mounted');
  return services;
}
