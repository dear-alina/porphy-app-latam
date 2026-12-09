import type { Clock } from './clock';
import { DEVICE_REGISTERED_KEY, shouldRegister, sortDevices, type Device, type Devices } from './devices';
import type { KeyValue } from './key-value';
import { createMemoryKeyValue } from './key-value.memory';

// Test and demo double: the account's phones in memory. `close` does what our service does.
export type MemoryDevices = Devices & {
  seed(device: { id: string; name: string; lastActiveAt?: number; closed?: boolean }): void;
  close(id: string): void;
  // What our service does without a target: closes every open phone but `caller`, and says which.
  closeOthers(caller: string): string[];
  readonly writes: number;
};

export function createMemoryDevices(
  opts: { deviceId?: string; keyValue?: KeyValue; clock?: Clock } = {},
): MemoryDevices {
  const thisPhone = opts.deviceId ?? 'synthetic-device-01';
  const kv = opts.keyValue ?? createMemoryKeyValue();
  const now = () => opts.clock?.now() ?? Date.now();
  const all = new Map<string, Omit<Device, 'isThisPhone'>>();
  const listeners = new Set<() => void>();
  let writes = 0;
  const notify = () => listeners.forEach((l) => l());
  const list = () => sortDevices([...all.values()].map((d) => ({ ...d, isThisPhone: d.id === thisPhone })));

  return {
    register(name) {
      const at = now();
      if (!shouldRegister(kv.get(DEVICE_REGISTERED_KEY), name, at)) return;
      kv.set(DEVICE_REGISTERED_KEY, { name, at });
      const current = all.get(thisPhone);
      if (current?.closed) return; // the rules reject it
      writes += 1;
      all.set(thisPhone, { id: thisPhone, name, lastActiveAt: at, closed: false });
      notify();
    },
    observeAll(listener) {
      const fn = () => listener(list());
      listeners.add(fn);
      fn();
      return () => listeners.delete(fn);
    },
    observeOwnClosed(onClosed) {
      let done = false;
      const fn = () => {
        if (done || !all.get(thisPhone)?.closed) return;
        done = true;
        onClosed();
      };
      listeners.add(fn);
      fn();
      return () => listeners.delete(fn);
    },
    seed(device) {
      all.set(device.id, {
        id: device.id,
        name: device.name,
        lastActiveAt: device.lastActiveAt ?? null,
        closed: device.closed ?? false,
      });
      notify();
    },
    close(id) {
      const device = all.get(id);
      if (!device || device.closed) return;
      all.set(id, { ...device, closed: true });
      notify();
    },
    closeOthers(caller) {
      const closed = [...all.values()].filter((d) => d.id !== caller && !d.closed).map((d) => d.id);
      for (const id of closed) all.set(id, { ...all.get(id)!, closed: true });
      if (closed.length > 0) notify();
      return closed;
    },
    get writes() {
      return writes;
    },
  };
}
