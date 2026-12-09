import { deleteDoc, doc, getDoc, setDoc, type Firestore } from '@react-native-firebase/firestore';
import {
  deleteObject,
  listAll,
  putFile,
  ref,
  writeToFile,
  type FirebaseStorage,
} from '@react-native-firebase/storage';
import { getRandomBytes } from 'expo-crypto';
import { File, Paths } from 'expo-file-system';
import type { PhotoFiles } from './camera';
import type { Clock } from './clock';
import { base64ToBytes, bytesToBase64, decryptPhoto, encryptPhoto, KEY_BYTES, NONCE_BYTES } from './photo-crypto';
import type { PhotoBackup } from './photo-backup';

const OPAQUE = { contentType: 'application/octet-stream' };

// The native SDK uploads and downloads files, not bytes: the encrypted photo passes through a temporary file
// in the cache folder, deleted right after.
export function createFirebasePhotoBackup(opts: {
  db: Firestore;
  storage: FirebaseStorage;
  files: PhotoFiles;
  uid: () => string;
  clock: Clock;
}): PhotoBackup {
  let cachedKey: { uid: string; key: Uint8Array } | null = null;
  const keyDoc = () => doc(opts.db, `patients/${opts.uid()}/keys/photos`);
  const photoRef = (photoId: string) => ref(opts.storage, `photos/${opts.uid()}/${photoId}`);
  const temp = (photoId: string) => new File(Paths.cache, `${photoId}.enc`);

  const readKey = async (): Promise<Uint8Array | null> => {
    const uid = opts.uid();
    if (cachedKey?.uid === uid) return cachedKey.key;
    const snap = await getDoc(keyDoc());
    const stored = snap.exists() ? (snap.data() as { key?: string }).key : undefined;
    if (!stored) return null;
    cachedKey = { uid, key: base64ToBytes(stored) };
    return cachedKey.key;
  };
  const requireKey = async () => {
    const key = await readKey();
    if (!key) throw new Error('The photo key does not exist yet');
    return key;
  };

  return {
    async ensureKey() {
      if (await readKey()) return;
      const key = getRandomBytes(KEY_BYTES);
      await setDoc(keyDoc(), { key: bytesToBase64(key), createdAt: opts.clock.now() });
      cachedKey = { uid: opts.uid(), key };
    },
    async upload(photoId) {
      const plain = await opts.files.bytesOf(photoId);
      if (!plain) return; // the photo was deleted meanwhile
      const sealed = encryptPhoto(await requireKey(), plain, getRandomBytes(NONCE_BYTES));
      const file = temp(photoId);
      try {
        await file.write(sealed);
        await putFile(photoRef(photoId), file.uri, OPAQUE);
      } finally {
        if (file.exists) file.delete();
      }
    },
    async download(photoId) {
      const file = temp(photoId);
      try {
        await writeToFile(photoRef(photoId), file.uri);
        const plain = decryptPhoto(await requireKey(), await file.bytes());
        await opts.files.put(photoId, plain);
        return true;
      } catch (error) {
        if ((error as { code?: string }).code === 'storage/object-not-found') return false;
        throw error;
      } finally {
        if (file.exists) file.delete();
      }
    },
    async remove(photoId) {
      try {
        await deleteObject(photoRef(photoId));
      } catch (error) {
        if ((error as { code?: string }).code !== 'storage/object-not-found') throw error;
      }
    },
    async wipeAll() {
      const all = await listAll(ref(opts.storage, `photos/${opts.uid()}`));
      await Promise.all(all.items.map((item) => deleteObject(item)));
      await deleteDoc(keyDoc());
      cachedKey = null;
    },
  };
}
