import type { DocMeta, LocalDb, ServerResult, Unsubscribe } from './local-db';

// Test double: same contract as the Firestore cache, starts offline, synthetic data only (RNF-10).
export type MemoryLocalDb = LocalDb & {
  goOnline(): void; // uploads pending writes, as Firestore does when the network comes back
  goOffline(): void;
  rejectNext(): void; // the next uploaded write is rejected, as the security rules would
  setNetworkEnabled(enabled: boolean): void; // like Firestore's disableNetwork/enableNetwork
  seed(path: string, data: object): void; // a document already on the phone and on the server, for tests
  wipeLocal(): void; // empties the phone's cache and its pending writes, as clearPersistence does
  peek(path: string): object | null; // what the phone has at that path, for tests
  observePending(listener: (pending: boolean) => void): () => void; // whether writes wait to go up
  readonly uploaded: number; // writes the server received, to check nothing left the phone
};

type Pending = { path: string; data: object | null; settle: (r: ServerResult) => void };

export function createMemoryLocalDb(): MemoryLocalDb {
  const local = new Map<string, object>(); // what the phone shows
  const server = new Map<string, object>(); // what the server accepted
  const queue: Pending[] = [];
  const docListeners = new Set<{ path: string; fn: (data: unknown, meta: DocMeta) => void }>();
  const colListeners = new Set<{ path: string; fn: (docs: ReadonlyMap<string, unknown>, meta: DocMeta) => void }>();
  let online = false;
  let networkEnabled = true;
  let rejectFlag = false;
  let uploaded = 0;
  const pendingListeners = new Set<(pending: boolean) => void>();
  const tellPending = () => {
    for (const l of pendingListeners) l(queue.length > 0);
  };

  const isPending = (path: string) => queue.some((p) => p.path === path);
  const meta = (pendingUpload: boolean): DocMeta => ({ pendingUpload, fromCache: !(online && networkEnabled) });
  const parent = (path: string) => path.slice(0, path.lastIndexOf('/'));

  const emit = (path: string) => {
    for (const l of docListeners) if (l.path === path) l.fn(local.get(path) ?? null, meta(isPending(path)));
    const col = parent(path);
    for (const l of colListeners) if (l.path === col) l.fn(children(col), meta(queue.some((p) => parent(p.path) === col)));
  };
  const children = (col: string) => {
    const docs = new Map<string, unknown>();
    for (const [p, d] of local) if (parent(p) === col) docs.set(p.slice(col.length + 1), d);
    return docs;
  };

  const flush = () => {
    while (online && networkEnabled && queue.length > 0) {
      const next = queue.shift()!;
      uploaded += 1;
      if (rejectFlag) {
        rejectFlag = false;
        const accepted = server.get(next.path);
        if (accepted) local.set(next.path, accepted);
        else local.delete(next.path); // the cache goes back to what the server has
        emit(next.path);
        next.settle('rejected');
      } else {
        if (next.data) server.set(next.path, next.data);
        else server.delete(next.path);
        emit(next.path);
        next.settle('accepted');
      }
    }
    tellPending();
  };

  const write = (path: string, data: object | null) => {
    if (data) local.set(path, data);
    else local.delete(path);
    let settle!: (r: ServerResult) => void;
    const result = new Promise<ServerResult>((resolve) => (settle = resolve));
    queue.push({ path, data, settle });
    emit(path);
    flush();
    return { server: result };
  };

  return {
    observeDoc<T>(path: string, listener: (data: T | null, meta: DocMeta) => void): Unsubscribe {
      const entry = { path, fn: listener as (data: unknown, meta: DocMeta) => void };
      docListeners.add(entry);
      listener((local.get(path) as T | undefined) ?? null, meta(isPending(path)));
      return () => docListeners.delete(entry);
    },
    observeCollection<T>(path: string, listener: (docs: ReadonlyMap<string, T>, meta: DocMeta) => void): Unsubscribe {
      const entry = { path, fn: listener as (docs: ReadonlyMap<string, unknown>, meta: DocMeta) => void };
      colListeners.add(entry);
      listener(children(path) as ReadonlyMap<string, T>, meta(false));
      return () => colListeners.delete(entry);
    },
    set: (path, data) => write(path, data),
    remove: (path) => write(path, null),
    goOnline() {
      online = true;
      flush();
    },
    goOffline() {
      online = false;
    },
    rejectNext() {
      rejectFlag = true;
    },
    seed(path, data) {
      local.set(path, data);
      server.set(path, data);
      emit(path);
    },
    wipeLocal() {
      const paths = [...local.keys()];
      local.clear();
      queue.length = 0;
      tellPending();
      for (const path of paths) emit(path);
    },
    peek: (path) => local.get(path) ?? null,
    observePending(listener) {
      pendingListeners.add(listener);
      listener(queue.length > 0);
      return () => pendingListeners.delete(listener);
    },
    setNetworkEnabled(enabled) {
      networkEnabled = enabled;
      flush();
    },
    get uploaded() {
      return uploaded;
    },
  };
}
