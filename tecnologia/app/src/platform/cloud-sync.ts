// Contract of the copy in the cloud (EQ-02, HU26). Without the person's authorization nothing leaves
// the phone: the store keeps every write locally and uploads them only once the copy is enabled.
export type CloudSync = {
  isEnabled(): boolean;
  enable(): Promise<void>;
  disable(): Promise<void>;
  // Whether writes are still waiting to go up: true until the server has all of them («se sube con conexión»).
  observePending(listener: (pending: boolean) => void): () => void;
};

// Stored in KeyValue; false until the person ticks the box at the end of onboarding.
export const SYNC_ENABLED_KEY = 'sync.enabled';
