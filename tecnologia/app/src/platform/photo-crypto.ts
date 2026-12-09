import { gcm } from '@noble/ciphers/aes.js';

// The photos travel and rest in the cloud encrypted with AES-256-GCM, with a key per account that only the
// account's phones read (decision 6). A file in the cloud is `nonce (12 bytes) || ciphertext with its tag`.
export const KEY_BYTES = 32;
export const NONCE_BYTES = 12;

export function encryptPhoto(key: Uint8Array, plain: Uint8Array, nonce: Uint8Array): Uint8Array {
  if (nonce.length !== NONCE_BYTES) throw new Error('The nonce must have 12 bytes');
  const sealed = gcm(key, nonce).encrypt(plain);
  const out = new Uint8Array(NONCE_BYTES + sealed.length);
  out.set(nonce, 0);
  out.set(sealed, NONCE_BYTES);
  return out;
}

// Throws if the key is another one or the file was changed: GCM checks its tag.
export function decryptPhoto(key: Uint8Array, data: Uint8Array): Uint8Array {
  if (data.length <= NONCE_BYTES) throw new Error('The file is too short to be an encrypted photo');
  return gcm(key, data.subarray(0, NONCE_BYTES)).decrypt(data.subarray(NONCE_BYTES));
}

// The key is kept in Firestore as base64.
export function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

export function base64ToBytes(text: string): Uint8Array {
  const binary = atob(text);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}
