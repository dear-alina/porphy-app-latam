import { collection, doc, onSnapshot, setDoc, type Firestore } from '@react-native-firebase/firestore';
import type { Clock } from './clock';
import { DEVICE_REGISTERED_KEY, shouldRegister, sortDevices, type Devices } from './devices';
import type { KeyValue } from './key-value';

type DeviceDoc = { name?: string; lastActiveAt?: number; closedAt?: unknown };

// The phones on Firestore. The write goes to the cache at once and uploads with the copy in the cloud on;
// `closedAt` is a server timestamp only our service writes.
export function createFirestoreDevices(opts: {
  db: Firestore;
  uid: () => string;
  deviceId: () => string;
  keyValue: KeyValue;
  clock: Clock;
}): Devices {
  const path = () => `patients/${opts.uid()}/devices`;
  return {
    register(name) {
      const now = opts.clock.now();
      if (!shouldRegister(opts.keyValue.get(DEVICE_REGISTERED_KEY), name, now)) return;
      opts.keyValue.set(DEVICE_REGISTERED_KEY, { name, at: now });
      setDoc(doc(opts.db, `${path()}/${opts.deviceId()}`), { name, lastActiveAt: now }, { merge: true }).catch(() => {
        // A closed phone is rejected by the rules: observeOwnClosed takes care of it.
      });
    },
    observeAll(listener, onError) {
      return onSnapshot(
        collection(opts.db, path()),
        (snap) => {
          const all = snap.docs.map((d) => {
            const data = d.data() as DeviceDoc;
            return {
              id: d.id,
              name: data.name ?? 'Celular',
              lastActiveAt: typeof data.lastActiveAt === 'number' ? data.lastActiveAt : null,
              closed: data.closedAt != null,
              isThisPhone: d.id === opts.deviceId(),
            };
          });
          listener(sortDevices(all));
        },
        onError,
      );
    },
    observeOwnClosed(onClosed) {
      let done = false;
      return onSnapshot(
        doc(opts.db, `${path()}/${opts.deviceId()}`),
        (snap) => {
          if (done || (snap.data() as DeviceDoc | undefined)?.closedAt == null) return;
          done = true;
          onClosed();
        },
        () => {},
      );
    },
  };
}
