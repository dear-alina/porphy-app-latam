import type { KeyValue } from './key-value';
import type { Unsubscribe } from './local-db';
import type { Delivery, TeamDb } from './team-db';

export const WAITING_KEY = 'team-db.waiting';
const READ_AGAIN_MS = 10 * 60 * 1000; // coming back to the app reads the configuration again after ten minutes
const RETRY_MS = 30 * 1000;
const TIMEOUT_MS = 10 * 1000;

type Data = Readonly<Record<string, unknown>>;
type Waiting = { readonly uid: string; readonly path: string; readonly data: Data };
type Value = Record<string, unknown>;

// Firestore's REST values.
export function toValue(v: unknown): Value {
  if (v === null || v === undefined) return { nullValue: null };
  if (typeof v === 'string') return { stringValue: v };
  if (typeof v === 'boolean') return { booleanValue: v };
  if (typeof v === 'number') return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
  if (Array.isArray(v)) return { arrayValue: { values: v.map(toValue) } };
  return { mapValue: { fields: toFields(v as Data) } };
}
const toFields = (data: Data) => Object.fromEntries(Object.entries(data).map(([k, v]) => [k, toValue(v)]));
export function fromValue(v: Value): unknown {
  if ('integerValue' in v || 'doubleValue' in v) return Number(v.integerValue ?? v.doubleValue);
  if ('arrayValue' in v) return ((v.arrayValue as { values?: Value[] }).values ?? []).map(fromValue);
  if ('mapValue' in v) return fromFields((v.mapValue as { fields?: Record<string, Value> }).fields);
  return Object.values(v)[0] ?? null;
}
const fromFields = (fields: Record<string, Value> = {}) => Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, fromValue(v)]));

// The same rules of Firestore, through its REST API and with the session's token: the phone's document store and its
// queue are never touched.
export function createHttpTeamDb(opts: {
  projectId: string;
  keyValue: KeyValue;
  uid: () => string | null;
  idToken: () => Promise<string>;
  onActive: (listener: () => void) => void; // the app came back to the front
  now?: () => number;
  fetch?: typeof fetch;
}): TeamDb {
  const doFetch = opts.fetch ?? fetch;
  const now = opts.now ?? Date.now;
  const base = `https://firestore.googleapis.com/v1/projects/${opts.projectId}/databases/(default)/documents`;

  const request = async (path: string, init: { method: 'GET' | 'POST'; body?: string }): Promise<Response> => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const token = await opts.idToken();
      return await doFetch(`${base}/${path}`, { ...init, headers: { Authorization: `Bearer ${token}`, ...(init.body ? { 'Content-Type': 'application/json' } : {}) }, signal: controller.signal });
    } finally {
      clearTimeout(timer);
    }
  };

  // Reading: one request for everyone who watches the same path, kept for a while.
  type Watch = { read: Promise<unknown>; at: number; uid: string | null; listeners: Set<{ data: (body: unknown) => void; error: (e: Error) => void }> };
  const watches = new Map<string, Watch>();
  const read = async (path: string) => {
    const response = await request(path, { method: 'GET' });
    if (response.status === 404) return null;
    if (!response.ok) throw new Error(`GET ${path} answered ${response.status}`);
    return (await response.json()) as unknown;
  };
  const ask = (path: string, watch: Watch) => {
    watch.at = now();
    watch.uid = opts.uid();
    watch.read = read(path);
    watch.read.then(
      (body) => watch.listeners.forEach((l) => l.data(body)),
      (e: Error) => {
        watch.at = 0; // the next one asks again
        watch.listeners.forEach((l) => l.error(e));
      },
    );
  };
  const observe = (path: string, data: (body: unknown) => void, error: (e: Error) => void): Unsubscribe => {
    const listener = { data, error };
    let watch = watches.get(path);
    const fresh = watch && watch.uid === opts.uid() && now() - watch.at < READ_AGAIN_MS;
    if (!watch) {
      watch = { read: Promise.resolve(null), at: 0, uid: null, listeners: new Set() };
      watches.set(path, watch);
    }
    const mine = watch;
    if (fresh) {
      let gone = false;
      mine.read.then(
        (body) => !gone && data(body),
        (e: Error) => !gone && error(e),
      );
      mine.listeners.add(listener);
      return () => {
        gone = true;
        mine.listeners.delete(listener);
      };
    }
    mine.listeners.add(listener);
    ask(path, mine);
    return () => void mine.listeners.delete(listener);
  };

  // Sending: what could not go waits in KeyValue with whose it is, and goes only with that session.
  const changed = new Set<() => void>();
  const waiting = () => opts.keyValue.get<Waiting[]>(WAITING_KEY) ?? [];
  const keep = (list: readonly Waiting[]) => {
    if (list.length > 0) opts.keyValue.set(WAITING_KEY, list);
    else opts.keyValue.remove(WAITING_KEY);
    changed.forEach((fn) => fn());
  };
  const send = async (path: string, data: Data): Promise<Delivery> => {
    const cut = path.lastIndexOf('/');
    let status: number;
    try {
      status = (await request(`${path.slice(0, cut)}?documentId=${encodeURIComponent(path.slice(cut + 1))}`, { method: 'POST', body: JSON.stringify({ fields: toFields(data) }) })).status;
    } catch {
      return 'waiting';
    }
    if (status < 300 || status === 409) return 'sent'; // 409: an earlier try did arrive
    return status === 401 || status === 408 || status === 429 || status >= 500 ? 'waiting' : 'rejected';
  };
  let timer: ReturnType<typeof setTimeout> | null = null;
  let flushing = false;
  const retryLater = () => {
    if (timer === null && waiting().some((w) => w.uid === opts.uid())) {
      timer = setTimeout(() => {
        timer = null;
        void flush();
      }, RETRY_MS);
    }
  };
  const flush = async () => {
    if (flushing) return;
    flushing = true;
    try {
      for (const item of waiting().filter((w) => w.uid === opts.uid())) {
        if ((await send(item.path, item.data)) === 'waiting') break;
        keep(waiting().filter((w) => w.path !== item.path));
      }
    } finally {
      flushing = false;
      retryLater();
    }
  };

  opts.onActive(() => {
    void flush();
    for (const [path, watch] of watches) if (watch.listeners.size > 0 && now() - watch.at >= READ_AGAIN_MS) ask(path, watch);
  });
  retryLater();

  const fromServer = { pendingUpload: false, fromCache: false };
  type Doc = { name: string; fields?: Record<string, Value> };
  return {
    observeDoc: <T>(path: string, listener: (data: T | null, meta: typeof fromServer) => void, onError: (e: Error) => void) =>
      observe(path, (body) => listener(body ? (fromFields((body as Doc).fields) as T) : null, fromServer), onError),
    observeCollection: <T>(path: string, listener: (docs: ReadonlyMap<string, T>, meta: typeof fromServer) => void, onError: (e: Error) => void) =>
      observe(`${path}?pageSize=300`, (body) => listener(new Map(((body as { documents?: Doc[] } | null)?.documents ?? []).map((d) => [d.name.slice(d.name.lastIndexOf('/') + 1), fromFields(d.fields) as T])), fromServer), onError),
    async create(path, data) {
      const delivery = await send(path, data);
      const uid = opts.uid();
      if (delivery === 'waiting' && uid) {
        keep([...waiting().filter((w) => w.path !== path), { uid, path, data }]);
        retryLater();
      }
      return delivery;
    },
    isWaiting: (path) => waiting().some((w) => w.path === path),
    subscribe(listener) {
      changed.add(listener);
      return () => changed.delete(listener);
    },
  };
}
