// Contract of the phone's document store (the Firestore cache in the app, a double in tests).
export type Unsubscribe = () => void;
export type DocMeta = { pendingUpload: boolean; fromCache: boolean };
export type ServerResult = 'accepted' | 'rejected';

// The write happens on the phone at once; `server` answers when the server accepts or rejects it.
export type WriteResult = { server: Promise<ServerResult> };

export type LocalDb = {
  observeDoc<T>(path: string, listener: (data: T | null, meta: DocMeta) => void, onError: (error: Error) => void): Unsubscribe;
  observeCollection<T>(path: string, listener: (docs: ReadonlyMap<string, T>, meta: DocMeta) => void, onError: (error: Error) => void): Unsubscribe;
  set<T extends object>(path: string, data: T): WriteResult;
  remove(path: string): WriteResult;
};
