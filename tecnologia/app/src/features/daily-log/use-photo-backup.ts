import { useCallback, useEffect, useMemo } from 'react';
import { useProfileState } from '@/features/access-profile';
import { useServices } from '@/platform/use-services';
import type { PatientProfile } from '@/shared/domain/profile';
import type { LesionPhoto } from './lesion';
import { createLesionStore } from './lesion-store';
import { PHOTO_QUEUE_KEY, withOp, withoutDone, type PhotoOp } from './photo-queue';

// The consent of «Fotos en la nube» counts while it was not revoked after it was given, and only with the
// copy of the data on (spec photo-backup).
export function hasPhotoConsent(profile: PatientProfile | null, cloudOn: boolean): boolean {
  const consent = profile?.photoConsent;
  if (!consent || !cloudOn) return false;
  const revoked = profile?.photoConsentRevokedAt;
  return !(typeof revoked === 'number' && revoked >= consent.at);
}

// Shared by every user of the hook on this phone: one step in the cloud at a time.
let running = false;

// The only way the app talks to the encrypted copy of the photos: it decides by the consent, and keeps in a
// queue (`photos.pending`) what could not be done without a connection, to try again later.
export function usePhotoBackup() {
  const { photoBackup, keyValue, camera, localDb, session, clock, cloudSync } = useServices();
  const uid = session.uid();
  const state = useProfileState(uid);
  const profile = state.status === 'ready' || state.status === 'terms-outdated' ? state.profile : null;
  const consented = hasPhotoConsent(profile, cloudSync.isEnabled());
  const store = useMemo(() => createLesionStore(localDb, uid, clock.now), [localDb, uid, clock]);
  const run = useCallback(async () => {
    if (running) return;
    running = true;
    try {
      for (;;) {
        const [backup, kv, cam, lesions] = [photoBackup, keyValue, camera, store];
        const next = (kv.get<PhotoOp[]>(PHOTO_QUEUE_KEY) ?? [])[0];
        if (!next) break;
        try {
          if (next.op === 'upload') {
            // A photo deleted meanwhile has nothing to upload.
            if (cam.files.uriOf(next.id)) {
              await backup.ensureKey();
              await backup.upload(next.id);
              await lesions.setInCloud([next.id], true);
            }
          } else if (next.op === 'remove') await backup.remove(next.id);
          else {
            await backup.wipeAll();
            await lesions.setInCloud('all', false);
          }
        } catch {
          break; // without a connection: the step stays for the next time
        }
        kv.set(PHOTO_QUEUE_KEY, withoutDone(kv.get<PhotoOp[]>(PHOTO_QUEUE_KEY) ?? [], next));
      }
    } finally {
      running = false;
    }
  }, [photoBackup, keyValue, camera, store]);

  // What was left from before is tried when the app opens, and again each time the phone's writes finished
  // going up: the connection is back.
  useEffect(() => {
    void run();
    return cloudSync.observePending((pending) => {
      if (!pending) void run();
    });
  }, [run, cloudSync]);

  const add = (op: PhotoOp) => {
    keyValue.set(PHOTO_QUEUE_KEY, withOp(keyValue.get<PhotoOp[]>(PHOTO_QUEUE_KEY) ?? [], op));
    void run();
  };

  return {
    consented,
    // A photo saved in a lesion: with the consent, it goes up encrypted.
    photoSaved: (id: string) => {
      if (consented) add({ op: 'upload', id });
    },
    // A photo gone for good: its copy goes too, and a pending upload is dropped.
    photoRemoved: (photo: LesionPhoto) => {
      const queued = (keyValue.get<PhotoOp[]>(PHOTO_QUEUE_KEY) ?? []).some((q) => q.op === 'upload' && q.id === photo.id);
      if (photo.inCloud || queued) add({ op: 'remove', id: photo.id });
    },
    // A photo of this account that is not on this phone: brought from the cloud when it has a copy.
    download: async (photo: LesionPhoto): Promise<boolean> => {
      if (!consented || !photo.inCloud) return false;
      try {
        return await photoBackup.download(photo.id);
      } catch {
        return false;
      }
    },
    // After «Acepto»: the photos already on the phone go up.
    uploadAll: (photos: readonly LesionPhoto[]) => {
      let queue = keyValue.get<PhotoOp[]>(PHOTO_QUEUE_KEY) ?? [];
      for (const p of photos) if (!p.inCloud && camera.files.uriOf(p.id)) queue = withOp(queue, { op: 'upload', id: p.id });
      keyValue.set(PHOTO_QUEUE_KEY, queue);
      void run();
    },
    // The consent revoked: every copy and the key go; the photos on the phone stay.
    revoke: () => add({ op: 'wipe' }),
    retry: run,
  };
}

export type PhotoBackupHook = ReturnType<typeof usePhotoBackup>;
