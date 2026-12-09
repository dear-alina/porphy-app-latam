import type { LocalDb, Unsubscribe } from '@/platform/local-db';
import type { LocalDate } from './daily-entry';
import type { Compared, Duration, Lesion, LesionPhoto } from './lesion';

// The skin lesions, one document each in patients/{uid}/lesions/{id}: through the phone's cache like the days,
// so they open without network and leave the phone only with the copy in the cloud on (EQ-02). The photos are
// not here: only their ids and dates (they stay on the phone, RF-22).
export function createLesionStore(db: LocalDb, uid: string, now: () => number) {
  const lesions = `patients/${uid}/lesions`;
  const write = (lesion: Lesion): Lesion => {
    void db.set(`${lesions}/${lesion.id}`, lesion).server;
    return lesion;
  };

  return {
    observe(listener: (lesions: readonly Lesion[]) => void, onError: (error: Error) => void): Unsubscribe {
      return db.observeCollection<Lesion>(lesions, (docs) => listener([...docs.values()]), onError);
    },
    add(input: { startDate: LocalDate; place: string | null; cause: string | null; signs: readonly string[]; photos: readonly LesionPhoto[] }): Lesion {
      const createdAt = now();
      return write({ id: `les-${createdAt}`, ...input, followUps: {}, closedDate: null, hours: null, deletedAt: null, createdAt });
    },
    followUp(lesion: Lesion, date: LocalDate, followUp: { signs: readonly string[]; compared: Compared | null }): Lesion {
      return write({ ...lesion, followUps: { ...lesion.followUps, [date]: followUp } });
    },
    addPhoto(lesion: Lesion, photo: LesionPhoto): Lesion {
      return write({ ...lesion, photos: [...lesion.photos, photo].sort((x, y) => x.date.localeCompare(y.date)) });
    },
    removePhoto(lesion: Lesion, id: string): Lesion {
      return write({ ...lesion, photos: lesion.photos.filter((p) => p.id !== id) });
    },
    close(lesion: Lesion, date: LocalDate, hours: Duration | null): Lesion {
      return write({ ...lesion, closedDate: date, hours });
    },
    // «Borrar esta lesión»: hidden at once, gone after «Deshacer» had its 5 seconds (`purge`).
    remove(lesion: Lesion): Lesion {
      return write({ ...lesion, deletedAt: now() });
    },
    restore(lesion: Lesion): Lesion {
      return write({ ...lesion, deletedAt: null });
    },
    purge(lesion: Lesion): void {
      void db.remove(`${lesions}/${lesion.id}`).server;
    },
    // Marks photos as having a copy in the cloud, or not ('all': every photo, when the consent is revoked).
    // Reads the lesions as they are now, so a photo saved a moment ago is found too.
    setInCloud(ids: readonly string[] | 'all', inCloud: boolean): Promise<void> {
      return new Promise((resolve, reject) => {
        let done = false;
        let unsubscribe: Unsubscribe | null = null;
        unsubscribe = db.observeCollection<Lesion>(
          lesions,
          (docs) => {
            if (done) return;
            done = true;
            for (const l of docs.values()) {
              const touched = l.photos.some((p) => (ids === 'all' || ids.includes(p.id)) && !!p.inCloud !== inCloud);
              if (touched) write({ ...l, photos: l.photos.map((p) => (ids === 'all' || ids.includes(p.id) ? { ...p, inCloud } : p)) });
            }
            setTimeout(() => unsubscribe?.(), 0);
            resolve();
          },
          (error) => {
            done = true;
            setTimeout(() => unsubscribe?.(), 0);
            reject(error);
          },
        );
      });
    },
    // «Borrar todo» al cambiar el tipo: every lesion goes; answers them so their photos can go too.
    removeAll(): Promise<readonly Lesion[]> {
      return new Promise((resolve, reject) => {
        let done = false;
        let unsubscribe: Unsubscribe | null = null;
        unsubscribe = db.observeCollection<Lesion>(
          lesions,
          (docs) => {
            if (done) return;
            done = true;
            const all = [...docs.values()];
            for (const l of all) void db.remove(`${lesions}/${l.id}`).server;
            setTimeout(() => unsubscribe?.(), 0);
            resolve(all);
          },
          (error) => {
            done = true;
            setTimeout(() => unsubscribe?.(), 0);
            reject(error);
          },
        );
      });
    },
  };
}

export type LesionStore = ReturnType<typeof createLesionStore>;
