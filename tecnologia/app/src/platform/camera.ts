import type { ComponentType } from 'react';

// The camera inside the app and the photos it keeps (RF-22): a photo is taken here, kept in the app's own
// folder and never written to the phone's gallery nor sent anywhere. Only the adapter knows Expo's camera.
export type CameraPermission = 'granted' | 'denied';

// Full screen: the preview, «Tomar foto» and «Cerrar». `onPhoto` gets a temporary file to keep with `save`.
export type CaptureViewProps = { visible: boolean; onPhoto: (tempUri: string) => void; onClose: () => void };

export type PhotoFiles = {
  save(tempUri: string): Promise<string>; // the photo's id
  uriOf(id: string): string | null; // null: the photo is not on this phone
  remove(id: string): void;
  // The photo's bytes, to encrypt it before it goes to the cloud; null if it is not on this phone.
  bytesOf(id: string): Promise<Uint8Array | null>;
  // Saves with that id a photo brought back from the cloud, already decrypted.
  put(id: string, bytes: Uint8Array): Promise<void>;
};

export type Camera = {
  requestPermission(): Promise<CameraPermission>;
  CaptureView: ComponentType<CaptureViewProps>;
  files: PhotoFiles;
};
