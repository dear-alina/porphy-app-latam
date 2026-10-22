import Constants, { ExecutionEnvironment } from 'expo-constants';
import { Platform } from 'react-native';
import type { DayRepository } from './repositories/day-repository';
import type { ProfileRepository } from './repositories/profile-repository';

// Firestore and MMKV are native modules: they exist only in a development or store build,
// never in Expo Go, on the web or in Jest, where importing them throws. Their adapters are
// therefore required lazily, and elsewhere the app runs on the in-memory doubles.
export const hasNativeStores = Platform.OS !== 'web' && Constants.executionEnvironment === ExecutionEnvironment.Bare;

export const firebaseConfigured = hasNativeStores && Constants.expoConfig?.extra?.firebaseConfigured === true;

/* eslint-disable @typescript-eslint/no-require-imports -- lazy load of native modules, see above */
export function createNativeDayRepository(uid: string): DayRepository | null {
  if (!firebaseConfigured) return null;
  const { getFirestore } = require('@react-native-firebase/firestore') as typeof import('@react-native-firebase/firestore');
  const { createFirestoreDayRepository } = require('./repositories/day-repository.firestore') as typeof import('./repositories/day-repository.firestore');
  // The persistent cache is on by default: the phone is the source of truth (ADR-001).
  return createFirestoreDayRepository(getFirestore(), uid);
}

export function createNativeProfileRepository(): ProfileRepository | null {
  if (!hasNativeStores) return null;
  const { createMmkvProfileRepository } = require('./repositories/profile-repository.mmkv') as typeof import('./repositories/profile-repository.mmkv');
  return createMmkvProfileRepository();
}
/* eslint-enable @typescript-eslint/no-require-imports */
