import Constants, { ExecutionEnvironment } from 'expo-constants';
import { useMemo, type ReactNode } from 'react';
import { Platform } from 'react-native';
import { unavailableAccountService } from './account-service';
import { systemClock } from './clock';
import { createMemoryContentSource } from './content-source.memory';
import { createMemoryLightSource } from './light-source.memory';
import { createMemoryServices } from './services.memory';
import type { FirebaseAuthConfig } from './session.firebase';
import { ServicesContext, type Services } from './use-services';

// Firestore and MMKV are native modules: they exist only in a development or store build,
// never in Expo Go, on the web or in Jest, where importing them throws. They are required lazily.
const hasNativeStores = Platform.OS !== 'web' && Constants.executionEnvironment === ExecutionEnvironment.Bare;
// app.config.ts says, per platform, whether its Firebase file was present at build time.
const firebaseByPlatform = Constants.expoConfig?.extra?.firebaseConfigured as { android?: boolean; ios?: boolean } | undefined;
const firebaseConfigured =
  hasNativeStores && (Platform.OS === 'android' || Platform.OS === 'ios') && firebaseByPlatform?.[Platform.OS] === true;

/* eslint-disable @typescript-eslint/no-require-imports -- lazy load of native modules, see above */
function createNativeServices(): Services {
  const { getFirestore } = require('@react-native-firebase/firestore') as typeof import('@react-native-firebase/firestore');
  const { createFirestoreLocalDb } = require('./local-db.firestore') as typeof import('./local-db.firestore');
  const { createMmkvKeyValue } = require('./key-value.mmkv') as typeof import('./key-value.mmkv');
  const { createFirebaseSession } = require('./session.firebase') as typeof import('./session.firebase');
  const { createFirestoreCloudSync } = require('./cloud-sync.firestore') as typeof import('./cloud-sync.firestore');
  const { createExpoLocation } = require('./location.expo') as typeof import('./location.expo');
  const { createHttpLightSource } = require('./light-source.http') as typeof import('./light-source.http');
  const { createExpoCamera } = require('./camera.expo') as typeof import('./camera.expo');
  const { createHttpAccountService } = require('./account-service.http') as typeof import('./account-service.http');
  const { createFirestoreDevices } = require('./devices.firestore') as typeof import('./devices.firestore');
  const { createFirebasePhotoBackup } = require('./photo-backup.firebase') as typeof import('./photo-backup.firebase');
  const { getStorage } = require('@react-native-firebase/storage') as typeof import('@react-native-firebase/storage');
  const authConfig = Constants.expoConfig?.extra?.auth as FirebaseAuthConfig | undefined;
  if (!authConfig) throw new Error('app.config.ts did not read the auth settings from google-services.json');
  const keyValue = createMmkvKeyValue();
  const db = getFirestore();
  // First, before anything can write: without authorization Firestore's network stays off (EQ-02).
  const cloudSync = createFirestoreCloudSync(db, keyValue);
  const session = createFirebaseSession(keyValue, authConfig, db); // Identity Platform: Google and email link (ADR-006)
  const servicesUrl = Constants.expoConfig?.extra?.servicesUrl as string | null | undefined;
  const camera = createExpoCamera();
  const uid = () => session.uid();
  const deviceId = () => session.deviceId();
  return {
    mode: 'native',
    localDb: createFirestoreLocalDb(db), // the persistent cache is on by default (ADR-001)
    cloudSync,
    keyValue,
    content: createMemoryContentSource(), // until the publishing tool produces the signed package (ADR-004)
    session,
    clock: systemClock,
    location: createExpoLocation(), // approximate only, rounded to a 10 km cell on the phone (ADR-005)
    // Without the service URL in the build, the light fails visibly and the rest of the app works.
    light: servicesUrl
      ? createHttpLightSource({ servicesUrl, idToken: () => session.idToken() })
      : createMemoryLightSource({ mode: 'fails' }),
    camera,
    account: servicesUrl
      ? createHttpAccountService({ servicesUrl, idToken: () => session.idToken(), deviceId })
      : unavailableAccountService,
    devices: createFirestoreDevices({ db, uid, deviceId, keyValue, clock: systemClock }),
    // The encrypted photos go to the project's default bucket (decision 10).
    photoBackup: createFirebasePhotoBackup({ db, storage: getStorage(), files: camera.files, uid, clock: systemClock }),
  };
}
/* eslint-enable @typescript-eslint/no-require-imports */

function chooseServices(): Services {
  if (firebaseConfigured) return createNativeServices();
  // Without the native store a build would save nothing: outside development it fails visibly.
  if (hasNativeStores && !__DEV__) throw new Error('Esta compilación no tiene configurado el almacén del teléfono: no puede guardar datos.');
  return createMemoryServices();
}

// Composition root: the only place that chooses the concrete implementations.
// Tests pass `services` with the in-memory doubles; the app never does.
export function ServicesProvider({ services, children }: { services?: Services; children: ReactNode }) {
  const value = useMemo<Services>(() => services ?? chooseServices(), [services]);
  return <ServicesContext.Provider value={value}>{children}</ServicesContext.Provider>;
}
