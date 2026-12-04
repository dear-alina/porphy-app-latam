import type { Unsubscribe, LocalDb } from '@/platform/local-db';
import type { PatientProfile } from '@/shared/domain/profile';

// The profile document lives in the phone's store (ADR-001); it uploads only if the person authorized the
// copy in the cloud. Its existence is the single sign that onboarding is done, also on a new phone.
export function createPatientProfileStore(db: LocalDb, uid: string) {
  const path = `patients/${uid}`;
  return {
    observe(listener: (profile: PatientProfile | null) => void, onError: (error: Error) => void): Unsubscribe {
      return db.observeDoc<PatientProfile>(path, (profile) => listener(profile), onError);
    },
    save(profile: PatientProfile) {
      return db.set(path, profile);
    },
  };
}
