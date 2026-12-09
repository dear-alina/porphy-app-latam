import { createMemoryCamera } from './camera.memory';
import { base64ToBytes, bytesToBase64, decryptPhoto, encryptPhoto, KEY_BYTES, NONCE_BYTES } from './photo-crypto';
import { createMemoryPhotoBackup } from './photo-backup.memory';

const KEY = Uint8Array.from({ length: KEY_BYTES }, (_, i) => i);
const OTHER_KEY = Uint8Array.from({ length: KEY_BYTES }, (_, i) => 255 - i);
const NONCE = Uint8Array.from({ length: NONCE_BYTES }, (_, i) => i * 3);
const PHOTO = Uint8Array.from({ length: 2048 }, (_, i) => (i * 13) % 256);

describe('photo encryption', () => {
  it('the encrypted text is not the original, and starts with the nonce', () => {
    const sealed = encryptPhoto(KEY, PHOTO, NONCE);
    expect(sealed.subarray(0, NONCE_BYTES)).toEqual(NONCE);
    expect(Buffer.from(sealed.subarray(NONCE_BYTES, NONCE_BYTES + PHOTO.length)).equals(Buffer.from(PHOTO))).toBe(false);
    expect(sealed.length).toBe(NONCE_BYTES + PHOTO.length + 16);
  });

  it('decrypting gives back the same bytes', () => {
    expect(decryptPhoto(KEY, encryptPhoto(KEY, PHOTO, NONCE))).toEqual(PHOTO);
  });

  it('another key fails', () => {
    expect(() => decryptPhoto(OTHER_KEY, encryptPhoto(KEY, PHOTO, NONCE))).toThrow();
  });

  it('a changed file fails', () => {
    const sealed = encryptPhoto(KEY, PHOTO, NONCE);
    sealed[NONCE_BYTES + 5] ^= 1;
    expect(() => decryptPhoto(KEY, sealed)).toThrow();
  });

  it('the key goes to base64 and back', () => {
    expect(base64ToBytes(bytesToBase64(KEY))).toEqual(KEY);
  });
});

describe('memory photo backup', () => {
  it('uploads encrypted, and a second phone gets the same photo back', async () => {
    const camera = createMemoryCamera();
    const backup = createMemoryPhotoBackup({ files: camera.files });
    const id = await camera.files.save('memory://shot-1');
    const original = camera.contents.get(id)!;
    await backup.ensureKey();
    await backup.upload(id);
    expect(Buffer.from(backup.cloud.get(id)!).includes(Buffer.from(original))).toBe(false);

    camera.wipe();
    expect(await backup.download(id)).toBe(true);
    expect(camera.contents.get(id)).toEqual(original);
    expect(await backup.download('otra')).toBe(false);
  });

  it('wipeAll deletes every copy and the key; without connection it rejects', async () => {
    const camera = createMemoryCamera();
    const backup = createMemoryPhotoBackup({ files: camera.files });
    await backup.ensureKey();
    await backup.upload(await camera.files.save('memory://shot-1'));
    backup.goOffline();
    await expect(backup.wipeAll()).rejects.toThrow('No connection');
    backup.goOnline();
    await backup.wipeAll();
    expect(backup.cloud.size).toBe(0);
    expect(backup.hasKey).toBe(false);
  });
});
