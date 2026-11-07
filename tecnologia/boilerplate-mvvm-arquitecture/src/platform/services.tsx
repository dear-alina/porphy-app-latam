import Constants, { ExecutionEnvironment } from 'expo-constants';
import { useMemo, type ReactNode } from 'react';
import { Platform } from 'react-native';
import { systemClock } from './clock';
import { createMemoryContentSource } from './content-source.memory';
import { createMemoryServices } from './services.memory';
import { createSyntheticSession } from './session';
import { ServicesContext, type Services } from './use-services';

// Firestore and MMKV are native modules: they exist only in a development or store build,
// never in Expo Go, on the web or in Jest, where importing them throws. They are required lazily.
const hasNativeStores = Platform.OS !== 'web' && Constants.executionEnvironment === ExecutionEnvironment.Bare;
const firebaseConfigured = hasNativeStores && Constants.expoConfig?.extra?.firebaseConfigured === true;

/* eslint-disable @typescript-eslint/no-require-imports -- lazy load of native modules, see above */
function createNativeServices(): Services {
  const { getFirestore } = require('@react-native-firebase/firestore') as typeof import('@react-native-firebase/firestore');
  const { createFirestoreLocalDb } = require('./local-db.firestore') as typeof import('./local-db.firestore');
  const { createMmkvKeyValue } = require('./key-value.mmkv') as typeof import('./key-value.mmkv');
  return {
    mode: 'native',
    localDb: createFirestoreLocalDb(getFirestore()), // the persistent cache is on by default (ADR-001)
    keyValue: createMmkvKeyValue(),
    content: createMemoryContentSource(), // until the publishing tool produces the signed package (ADR-004)
    session: createSyntheticSession(), // until Identity Platform is wired (ADR-006)
    clock: systemClock,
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
