import type { MemoryLocalDb } from './local-db.memory';
import type { Delivery, TeamDb } from './team-db';

// Test and demo double over the in-memory store: a test seeds `app-config/current` or looks at `event-signups`.
export type MemoryTeamDb = TeamDb & { setOnline(online: boolean): void; setRejecting(rejecting: boolean): void };

export function createMemoryTeamDb(db: MemoryLocalDb): MemoryTeamDb {
  let online = true;
  let rejecting = false;
  const waiting = new Map<string, object>();
  const listeners = new Set<() => void>();
  const tell = () => listeners.forEach((fn) => fn());
  return {
    observeDoc: db.observeDoc,
    observeCollection: db.observeCollection,
    async create(path, data): Promise<Delivery> {
      if (rejecting) return 'rejected';
      if (online) {
        db.set(path, data);
        return 'sent';
      }
      waiting.set(path, data);
      tell();
      return 'waiting';
    },
    isWaiting: (path) => waiting.has(path),
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    setOnline(next) {
      online = next;
      if (!online) return;
      for (const [path, data] of waiting) db.set(path, data);
      waiting.clear();
      tell();
    },
    setRejecting: (next) => (rejecting = next),
  };
}
