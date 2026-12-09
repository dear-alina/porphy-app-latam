// The encrypted copy of the photos in Cloud Storage (photos/{uid}/{photoId}), only with the person's consent
// (RF-22, spec photo-backup). The photo is encrypted on the phone before it leaves; the key lives in
// patients/{uid}/keys/photos and nowhere else. Every method rejects when there is no connection, so the caller
// can queue it.
export type PhotoBackup = {
  // Creates the account's key the first time; afterwards it does nothing.
  ensureKey(): Promise<void>;
  // Encrypts and uploads a photo that is on this phone.
  upload(photoId: string): Promise<void>;
  // Downloads, decrypts and saves on this phone a photo that has a copy. False if there is no copy.
  download(photoId: string): Promise<boolean>;
  // Deletes the copy of one photo; a copy that is already gone is not an error.
  remove(photoId: string): Promise<void>;
  // Deletes every copy of the account and its key, when the consent is revoked.
  wipeAll(): Promise<void>;
};
