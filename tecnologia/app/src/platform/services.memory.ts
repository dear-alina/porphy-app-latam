import type { PatientProfile, Porphyria, PorphyriaType } from '@/shared/domain/profile';
import { systemClock, type Clock } from './clock';
import { SYNC_ENABLED_KEY } from './cloud-sync';
import { createMemoryCloudSync } from './cloud-sync.memory';
import { createMemoryContentSource } from './content-source.memory';
import { createMemoryLightSource, type MemoryLightSource } from './light-source.memory';
import { createMemoryCamera, type MemoryCamera } from './camera.memory';
import { createMemoryLocation, type MemoryLocation } from './location.memory';
import type { KeyValue } from './key-value';
import { createMemoryKeyValue } from './key-value.memory';
import { createMemoryLocalDb, type MemoryLocalDb } from './local-db.memory';
import { createMemorySession, type MemorySession } from './session.memory';
import { PROVISIONAL_LEGAL_TEXTS } from './synthetic/country';
import type { Services } from './use-services';

export type MemoryServices = Services & { localDb: MemoryLocalDb; session: MemorySession; location: MemoryLocation; light: MemoryLightSource; camera: MemoryCamera };

const SYNTHETIC_UID = 'synthetic-patient-01';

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
  return {
    mode: 'demo',
    localDb,
    cloudSync: createMemoryCloudSync(localDb, keyValue),
    keyValue,
    content: createMemoryContentSource(),
    session: createMemorySession({ keyValue, signedIn: opts.signedIn, uid: SYNTHETIC_UID }),
    clock,
    location: opts.location ?? createMemoryLocation(),
    light: opts.light ?? createMemoryLightSource({ clock }),
    camera: opts.camera ?? createMemoryCamera(),
  };
}
