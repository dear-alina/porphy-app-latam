import { useMemo, useState, useSyncExternalStore } from 'react';
import { createPatientProfileStore } from '@/features/access-profile';
import { todayLocal } from '@/features/daily-log';
import { useServices } from '@/platform/use-services';
import type { PatientProfile } from '@/shared/domain/profile';
import { buildProfile } from './build-profile';
import { createOnboardingDraftStore } from './onboarding-draft-store';

export const CLOUD_COPY_FAILED = 'No pudimos activar la copia en la nube. Inténtalo otra vez, o desmarca la casilla para seguir sin ella.';
export const SAVE_FAILED = 'No pudimos guardar tus datos. Inténtalo otra vez.';

// The end of onboarding (RF-48, EQ-02, HU26): accept the policy and terms, and decide on the copy in the
// cloud. With `existing`, the person already has a profile and only accepts a newer version of the texts.
export function useAcceptTerms(existing: PatientProfile | null) {
  const { keyValue, localDb, cloudSync, content, session, clock } = useServices();
  const drafts = useMemo(() => createOnboardingDraftStore(keyValue), [keyValue]);
  const draft = useSyncExternalStore(drafts.subscribe, drafts.read);
  const legal = content.legalTexts();
  const [cloudCopy, setCloudCopy] = useState(false); // unticked by default (RF-48)
  const [busy, setBusy] = useState(false);
  // «Acepto» works only once the person reached the end of the texts, as in the prototype.
  const [reachedEnd, setReachedEnd] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return {
    legal,
    renewal: existing !== null,
    cloudCopy,
    busy,
    error,
    reachedEnd,
    canAccept: reachedEnd && !busy,
    markReachedEnd: () => setReachedEnd(true),
    setCloudCopy: (value: boolean) => {
      setCloudCopy(value);
      setError(null);
    },
    back: () => drafts.update({ step: 'your-porphyria' }),
    // Never leaves «Acepto» dead: `busy` always ends, and a failure is told calmly. The copy is turned on
    // before the profile is written: if that fails nothing is saved yet, the sheet stays open and the
    // person can try again or untick the box. (Saved first, the new profile would take the person into
    // the app and the message would never be read.) Nothing leaves the phone before the profile, the
    // first document, is written with the authorization and its date.
    accept: async () => {
      if (!reachedEnd || busy) return;
      setBusy(true);
      setError(null);
      try {
        const profiles = createPatientProfileStore(localDb, session.uid());
        const now = clock.now();
        if (existing) {
          profiles.save({ ...existing, termsAccepted: { version: legal.version, at: now } });
          return;
        }
        if (cloudCopy) {
          try {
            await cloudSync.enable();
          } catch {
            setError(CLOUD_COPY_FAILED);
            return;
          }
        }
        profiles.save(
          buildProfile(draft, { country: content.country().code, today: todayLocal(new Date(now)), termsVersion: legal.version, now, cloudCopy }),
        );
        drafts.clear();
      } catch {
        setError(SAVE_FAILED);
      } finally {
        setBusy(false);
      }
    },
  };
}

export type AcceptTermsViewModel = ReturnType<typeof useAcceptTerms>;
