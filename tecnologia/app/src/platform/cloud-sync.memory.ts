import { SYNC_ENABLED_KEY, type CloudSync } from './cloud-sync';
import type { KeyValue } from './key-value';
import type { MemoryLocalDb } from './local-db.memory';

// Double of the copy in the cloud: it turns the in-memory store's network on or off.
export function createMemoryCloudSync(localDb: MemoryLocalDb, kv: KeyValue): CloudSync {
  const isEnabled = () => kv.get<boolean>(SYNC_ENABLED_KEY) === true;
  localDb.setNetworkEnabled(isEnabled());
  return {
    isEnabled,
    async enable() {
      kv.set(SYNC_ENABLED_KEY, true);
      localDb.setNetworkEnabled(true);
    },
    async disable() {
      kv.set(SYNC_ENABLED_KEY, false);
      localDb.setNetworkEnabled(false);
    },
    observePending: (listener) => localDb.observePending(listener),
  };
}
