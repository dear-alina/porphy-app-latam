import { collection, deleteDoc, doc, onSnapshot, setDoc, type Firestore } from '@react-native-firebase/firestore';
import type { DocMeta, LocalDb, ServerResult } from './local-db';

// The promise does not resolve until the server confirms; without network it can take a long time.
const answer = (write: Promise<void>) => ({
  server: write.then(
    (): ServerResult => 'accepted',
    (): ServerResult => 'rejected',
  ),
});

export function createFirestoreLocalDb(db: Firestore): LocalDb {
  return {
    observeDoc<T>(path: string, listener: (data: T | null, meta: DocMeta) => void, onError: (error: Error) => void) {
      return onSnapshot(
        doc(db, path),
        { includeMetadataChanges: true },
        (snap) => listener(snap.exists() ? (snap.data() as T) : null, { pendingUpload: snap.metadata.hasPendingWrites, fromCache: snap.metadata.fromCache }),
        onError,
      );
    },
    observeCollection<T>(path: string, listener: (docs: ReadonlyMap<string, T>, meta: DocMeta) => void, onError: (error: Error) => void) {
      return onSnapshot(
        collection(db, path),
        { includeMetadataChanges: true },
        (snap) => {
          const docs = new Map<string, T>();
          snap.forEach((d) => {
            docs.set(d.id, d.data() as T);
          });
          listener(docs, { pendingUpload: snap.metadata.hasPendingWrites, fromCache: snap.metadata.fromCache });
        },
        onError,
      );
    },
    set: (path, data) => answer(setDoc(doc(db, path), data)),
    remove: (path) => answer(deleteDoc(doc(db, path))),
  };
}
