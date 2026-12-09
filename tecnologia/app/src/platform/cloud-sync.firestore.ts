import { disableNetwork, enableNetwork, onSnapshotsInSync, waitForPendingWrites, type Firestore } from '@react-native-firebase/firestore';
import { SYNC_ENABLED_KEY, type CloudSync } from './cloud-sync';
import type { KeyValue } from './key-value';

// With the network disabled, Firestore keeps serving and saving from its persistent cache and holds
// every write as pending; enabling it uploads them. Created before any other service touches
// Firestore, so the first write already respects the person's choice.
export function createFirestoreCloudSync(db: Firestore, kv: KeyValue): CloudSync {
  const isEnabled = () => kv.get<boolean>(SYNC_ENABLED_KEY) === true;
  if (!isEnabled()) void disableNetwork(db);
  return {
    isEnabled,
    async enable() {
      kv.set(SYNC_ENABLED_KEY, true);
      await enableNetwork(db);
    },
    async disable() {
      kv.set(SYNC_ENABLED_KEY, false);
      await disableNetwork(db);
    },
    // Pending until waitForPendingWrites resolves (it waits while there is no network); asked again each time
    // the listeners are in sync, which happens after every local write.
    observePending(listener) {
      let stopped = false;
      let round = 0;
      const check = () => {
        const mine = (round += 1);
        listener(true);
        void waitForPendingWrites(db).then(
          () => !stopped && mine === round && listener(false),
          () => {},
        );
      };
      check();
      const unsubscribe = onSnapshotsInSync(db, check);
      return () => {
        stopped = true;
        unsubscribe();
      };
    },
  };
}
