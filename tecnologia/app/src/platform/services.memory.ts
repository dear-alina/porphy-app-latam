import type { PatientProfile, Porphyria, PorphyriaType } from '@/shared/domain/profile';
import { createMemoryAccountService, type MemoryAccountService } from './account-service.memory';
import { createMemoryAppInfo, type MemoryAppInfo } from './app-info.memory';
import { createMemoryBrowser, type MemoryBrowser } from './browser.memory';
import { createMemoryDocuments, type MemoryDocuments } from './documents.memory';
import { createMemoryLocalNotifications, type MemoryLocalNotifications } from './local-notifications.memory';
import { createMemoryPhone, type MemoryPhone } from './phone.memory';
import { createFirestoreRemoteConfig } from './remote-config.firestore';
import { createMemoryTeamDb, type MemoryTeamDb } from './team-db.memory';
import { createMemoryVideo, type MemoryVideo } from './video.memory';
import { createMemoryWidgetBridge, type MemoryWidgetBridge } from './widget-bridge.memory';
import { systemClock, type Clock } from './clock';
import { SYNC_ENABLED_KEY } from './cloud-sync';
import { createMemoryCloudSync } from './cloud-sync.memory';
import { createMemoryContentSource } from './content-source.memory';
import { createMemoryDevices, type MemoryDevices } from './devices.memory';
import { createMemoryPhotoBackup, type MemoryPhotoBackup } from './photo-backup.memory';
import { createMemoryLightSource, type MemoryLightSource } from './light-source.memory';
import { createMemoryCamera, type MemoryCamera } from './camera.memory';
import { createMemoryLocation, type MemoryLocation } from './location.memory';
import type { KeyValue } from './key-value';
import { createMemoryKeyValue } from './key-value.memory';
import { createMemoryLocalDb, type MemoryLocalDb } from './local-db.memory';
import { createMemorySession, type MemorySession } from './session.memory';
import { PROVISIONAL_LEGAL_TEXTS } from './synthetic/country';
import type { Services } from './use-services';

export type MemoryServices = Services & {
  localDb: MemoryLocalDb;
  session: MemorySession;
  location: MemoryLocation;
  light: MemoryLightSource;
  camera: MemoryCamera;
  account: MemoryAccountService;
  devices: MemoryDevices;
  photoBackup: MemoryPhotoBackup;
  notifications: MemoryLocalNotifications;
  documents: MemoryDocuments;
  phone: MemoryPhone;
  browser: MemoryBrowser;
  teamDb: MemoryTeamDb;
  appInfo: MemoryAppInfo;
  widget: MemoryWidgetBridge;
  video: MemoryVideo;
};

const SYNTHETIC_UID = 'synthetic-patient-01';
export const SYNTHETIC_DEVICE = 'synthetic-device-01';

// A complete synthetic profile for the given type (RNF-10: never real data).
export function syntheticProfile(type: PorphyriaType): PatientProfile {
  const porphyria: Porphyria =
    type === 'hepatic-general' || type === 'cutaneous-general'
      ? { diagnosed: false, family: type === 'hepatic-general' ? 'hepatic' : 'cutaneous' }
      : { diagnosed: true, type, year: 2020, tests: ['biochemical'] };
  return {
    givenNames: 'Paciente',
    familyNames: 'Sintético',
    birthDate: '1990-01-01',
    sex: 'undisclosed',
    country: 'PE',
    divisions: ['15', '1501', '150101'],
    porphyria,
    otherConditions: [],
    termsAccepted: { version: PROVISIONAL_LEGAL_TEXTS.version, at: 0 },
    cloudCopyAuthorizedAt: 0,
  };
}

// In-memory doubles with synthetic data: for tests, the web preview and Expo Go.
// - type: a person who already finished onboarding with that type; without it, onboarding is pending.
// - signedIn: the session starts signed in unless false (to test the sign-in screens).
// - syncEnabled: the copy in the cloud is on unless false (to test that nothing leaves the phone).
// - location and light: a cell in Lima with permission, and a high day; pass doubles in other modes.
export function createMemoryServices(
  opts: {
    type?: PorphyriaType;
    localDb?: MemoryLocalDb;
    keyValue?: KeyValue;
    clock?: Clock;
    signedIn?: boolean;
    syncEnabled?: boolean;
    location?: MemoryLocation;
    light?: MemoryLightSource;
    camera?: MemoryCamera;
    devices?: MemoryDevices;
    photoBackup?: MemoryPhotoBackup;
    notifications?: MemoryLocalNotifications;
    appInfo?: MemoryAppInfo;
    widget?: MemoryWidgetBridge;
  } = {},
): MemoryServices {
  const clock = opts.clock ?? systemClock;
  const keyValue = opts.keyValue ?? createMemoryKeyValue();
  const localDb = opts.localDb ?? createMemoryLocalDb();
  if (opts.type) {
    keyValue.set('profile.type', opts.type);
    localDb.seed(`patients/${SYNTHETIC_UID}`, syntheticProfile(opts.type));
  }
  if (keyValue.get(SYNC_ENABLED_KEY) === null) keyValue.set(SYNC_ENABLED_KEY, opts.syncEnabled ?? true);
  const camera = opts.camera ?? createMemoryCamera();
  const devices = opts.devices ?? createMemoryDevices({ deviceId: SYNTHETIC_DEVICE, keyValue, clock });
  // Our service closes the phones; the double does it on the devices double, never this phone.
  const account = createMemoryAccountService({
    onClose: (target) => {
      if (target === undefined) return devices.closeOthers(SYNTHETIC_DEVICE);
      if (target === SYNTHETIC_DEVICE) return [];
      devices.close(target);
      return [target];
    },
  });
  return {
    mode: 'demo',
    localDb,
    cloudSync: createMemoryCloudSync(localDb, keyValue),
    keyValue,
    content: createMemoryContentSource(),
    session: createMemorySession({
      keyValue,
      signedIn: opts.signedIn,
      uid: SYNTHETIC_UID,
      deviceId: SYNTHETIC_DEVICE,
      onDeleteLocalData: () => {
        localDb.wipeLocal();
        camera.wipe();
      },
    }),
    clock,
    location: opts.location ?? createMemoryLocation(),
    light: opts.light ?? createMemoryLightSource({ clock }),
    camera,
    account,
    devices,
    photoBackup: opts.photoBackup ?? createMemoryPhotoBackup({ files: camera.files }),
    notifications: opts.notifications ?? createMemoryLocalNotifications(),
    documents: createMemoryDocuments(),
    phone: createMemoryPhone(),
    browser: createMemoryBrowser(),
    // The same reader as the app's, over the in-memory store: a test seeds `app-config/current` and `corrections`.
    remoteConfig: createFirestoreRemoteConfig(localDb, keyValue),
    teamDb: createMemoryTeamDb(localDb),
    appInfo: opts.appInfo ?? createMemoryAppInfo(),
    widget: opts.widget ?? createMemoryWidgetBridge(),
    video: createMemoryVideo(),
  };
}
