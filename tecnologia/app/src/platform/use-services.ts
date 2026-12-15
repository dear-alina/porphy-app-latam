import { createContext, useContext } from 'react';
import type { AccountService } from './account-service';
import type { AppInfo } from './app-info';
import type { Browser } from './browser';
import type { Camera } from './camera';
import type { Clock } from './clock';
import type { CloudSync } from './cloud-sync';
import type { ContentSource } from './content-source';
import type { Devices } from './devices';
import type { Documents } from './documents';
import type { KeyValue } from './key-value';
import type { LightSource } from './light-source';
import type { LocalDb } from './local-db';
import type { LocalNotifications } from './local-notifications';
import type { Location } from './location';
import type { Phone } from './phone';
import type { PhotoBackup } from './photo-backup';
import type { RemoteConfig } from './remote-config';
import type { Session } from './session';
import type { TeamDb } from './team-db';
import type { Video } from './video';
import type { WidgetBridge } from './widget-bridge';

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
  notifications: LocalNotifications; // reminders shown by the phone, without connection (RF-25, RF-35)
  documents: Documents; // the card's PDF, the export and the mail (RF-46, RF-28)
  phone: Phone; // opens the dialer and the messages app; never calls by itself (RF-27)
  browser: Browser; // a web page inside the app (RF-33)
  remoteConfig: RemoteConfig; // the minimum version, what is turned off and the corrections (RF-45, RF-42)
  teamDb: TeamDb; // what the person sends to UPA: a sign-up, an opinion (RF-31, RF-34)
  appInfo: AppInfo; // the installed version and whether there is connection
  widget: WidgetBridge; // the log widget on the home screen (RF-50)
  video: Video; // the player of the type's videos (RF-44)
};

export const ServicesContext = createContext<Services | null>(null);

export function useServices(): Services {
  const services = useContext(ServicesContext);
  if (!services) throw new Error('ServicesProvider is not mounted');
  return services;
}
