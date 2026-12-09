import type { PhotoFiles } from './camera';
import { decryptPhoto, encryptPhoto, KEY_BYTES, NONCE_BYTES } from './photo-crypto';
import type { PhotoBackup } from './photo-backup';

// Test and demo double: the cloud is a map, with the same encryption as the adapter, so a test can check that
// what was uploaded is not the original. `goOffline` makes every call reject, like without connection.
export type MemoryPhotoBackup = PhotoBackup & {
  readonly cloud: ReadonlyMap<string, Uint8Array>;
  readonly hasKey: boolean;
  goOffline(): void;
  goOnline(): void;
};

const pseudoRandom = (length: number, seed: number) => Uint8Array.from({ length }, (_, i) => (seed * 31 + i * 7) % 256);

export function createMemoryPhotoBackup(opts: { files: PhotoFiles }): MemoryPhotoBackup {
  const cloud = new Map<string, Uint8Array>();
  let key: Uint8Array | null = null;
  let online = true;
  let nonces = 0;
  const check = () => {
    if (!online) throw new Error('No connection');
  };
  const requireKey = () => {
    if (!key) throw new Error('The photo key does not exist yet');
    return key;
  };
  return {
    async ensureKey() {
      check();
      key ??= pseudoRandom(KEY_BYTES, 7);
    },
    async upload(photoId) {
      check();
      const plain = await opts.files.bytesOf(photoId);
      if (!plain) return;
      cloud.set(photoId, encryptPhoto(requireKey(), plain, pseudoRandom(NONCE_BYTES, (nonces += 1))));
    },
    async download(photoId) {
      check();
      const sealed = cloud.get(photoId);
      if (!sealed) return false;
      await opts.files.put(photoId, decryptPhoto(requireKey(), sealed));
      return true;
    },
    async remove(photoId) {
      check();
      cloud.delete(photoId);
    },
    async wipeAll() {
      check();
      cloud.clear();
      key = null;
    },
    cloud,
    get hasKey() {
      return key !== null;
    },
    goOffline: () => (online = false),
    goOnline: () => (online = true),
  };
}
