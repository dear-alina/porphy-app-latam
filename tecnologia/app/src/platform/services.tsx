import Constants, { ExecutionEnvironment } from 'expo-constants';
import { useMemo, type ReactNode } from 'react';
import { AppState, Platform } from 'react-native';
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
type DeviceServices = Pick<Services, 'notifications' | 'documents' | 'phone' | 'browser' | 'appInfo' | 'video'>;

// What the phone itself does (the dialer, files, notifications, the browser, the video): the same in a build with
// Firebase and in a demo build, so a development APK without Firebase can still try them.
function createDeviceServices(): DeviceServices {
  const { createExpoLocalNotifications } = require('./local-notifications.expo') as typeof import('./local-notifications.expo');
  const { createExpoDocuments } = require('./documents.expo') as typeof import('./documents.expo');
  const { createNativePhone } = require('./phone.native') as typeof import('./phone.native');
  const { createExpoBrowser } = require('./browser.expo') as typeof import('./browser.expo');
  const { createExpoAppInfo } = require('./app-info.expo') as typeof import('./app-info.expo');
  const { createExpoVideo } = require('./video.expo') as typeof import('./video.expo');
  const linkHost = (Constants.expoConfig?.extra?.auth as FirebaseAuthConfig | undefined)?.linkHost;
  return {
    notifications: createExpoLocalNotifications(),
    documents: createExpoDocuments(),
    phone: createNativePhone(),
    browser: createExpoBrowser(),
    appInfo: createExpoAppInfo({ probeUrl: linkHost ? `https://${linkHost}/` : null }),
    video: createExpoVideo(),
  };
}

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
  const { createFirestoreRemoteConfig } = require('./remote-config.firestore') as typeof import('./remote-config.firestore');
  const { createHttpTeamDb } = require('./team-db.http') as typeof import('./team-db.http');
  const { getApp } = require('@react-native-firebase/app') as typeof import('@react-native-firebase/app');
  const { createAndroidWidgetBridge } = require('./widget-bridge.android') as typeof import('./widget-bridge.android');
  const { createMemoryWidgetBridge } = require('./widget-bridge.memory') as typeof import('./widget-bridge.memory');
  const authConfig = Constants.expoConfig?.extra?.auth as FirebaseAuthConfig | undefined;
  if (!authConfig) throw new Error('app.config.ts did not read the auth settings from google-services.json');
  const keyValue = createMmkvKeyValue();
  const db = getFirestore();
  // First, before anything can write: without authorization Firestore's network stays off (EQ-02).
  const cloudSync = createFirestoreCloudSync(db, keyValue);
  const session = createFirebaseSession(keyValue, authConfig, db); // Identity Platform: Google and email link (ADR-006)
  // Only a non-empty text counts as the URL: the config may hand over {} when the variable is missing.
  const configuredUrl: unknown = Constants.expoConfig?.extra?.servicesUrl;
  const servicesUrl = typeof configuredUrl === 'string' && configuredUrl !== '' ? configuredUrl : null;
  const camera = createExpoCamera();
  const uid = () => session.uid();
  const deviceId = () => session.deviceId();
  const localDb = createFirestoreLocalDb(db); // the persistent cache is on by default (ADR-001)
  // Apart from the store above, whose network is off without the copy in the cloud.
  const teamDb = createHttpTeamDb({
    projectId: getApp().options.projectId ?? '',
    keyValue,
    uid: () => session.current()?.uid ?? null,
    idToken: () => session.idToken(),
    onActive: (listener) => void AppState.addEventListener('change', (state) => state === 'active' && listener()),
  });
  return {
    mode: 'native',
    localDb,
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
    ...createDeviceServices(),
    remoteConfig: createFirestoreRemoteConfig(teamDb, keyValue),
    teamDb,
    widget: Platform.OS === 'android' ? createAndroidWidgetBridge(keyValue) : createMemoryWidgetBridge(), // the widget exists only on Android
  };
}
/* eslint-enable @typescript-eslint/no-require-imports */

function chooseServices(): Services {
  if (firebaseConfigured) return createNativeServices();
  // Without the native store a build would save nothing: outside development it fails visibly.
  if (hasNativeStores && !__DEV__) throw new Error('Esta compilación no tiene configurado el almacén del teléfono: no puede guardar datos.');
  // A development build without Firebase: the doubles for the data, the phone's own services for the rest.
  return hasNativeStores ? { ...createMemoryServices(), ...createDeviceServices() } : createMemoryServices();
}

// Composition root: the only place that chooses the concrete implementations.
// Tests pass `services` with the in-memory doubles; the app never does.
export function ServicesProvider({ services, children }: { services?: Services; children: ReactNode }) {
  const value = useMemo<Services>(() => services ?? chooseServices(), [services]);
  return <ServicesContext.Provider value={value}>{children}</ServicesContext.Provider>;
}
