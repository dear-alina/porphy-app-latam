import { createMemoryKeyValue } from './key-value.memory';
import { createFirestoreRemoteConfig } from './remote-config.firestore';
import { createHttpTeamDb, fromValue, toValue, WAITING_KEY } from './team-db.http';

type Answer = { status: number; body?: unknown } | 'offline';

function setup(answer: () => Answer) {
  const calls: { url: string; method: string; body: string | undefined; auth: string }[] = [];
  let active = () => {};
  const state = { uid: 'A' as string | null, now: 1000 };
  const keyValue = createMemoryKeyValue();
  const db = createHttpTeamDb({
    projectId: 'demo',
    keyValue,
    uid: () => state.uid,
    idToken: async () => `token-${state.uid}`,
    onActive: (fn) => (active = fn),
    now: () => state.now,
    fetch: (async (url: string, init: RequestInit) => {
      calls.push({ url, method: init.method!, body: init.body as string | undefined, auth: (init.headers as Record<string, string>).Authorization });
      const a = answer();
      if (a === 'offline') throw new TypeError('Network request failed');
      return { status: a.status, ok: a.status < 300, json: async () => a.body } as Response;
    }) as typeof fetch,
  });
  return { db, calls, keyValue, state, comeBack: () => active() };
}
const settle = async () => {
  for (let i = 0; i < 20; i += 1) await Promise.resolve();
};

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

it('writes and reads Firestore’s values', () => {
  const data = { a: 'x', n: 3, d: 1.5, b: false, z: null, list: ['PCT', 2], map: { videos: false } };
  expect(fromValue(toValue(data))).toEqual(data);
  expect(toValue(3)).toEqual({ integerValue: '3' });
});

it('the configuration is read once for everyone, and again after ten minutes on coming back', async () => {
  let min = '1.2.0';
  const { db, calls, keyValue, state, comeBack } = setup(() => ({ status: 200, body: { name: 'x/app-config/current', fields: toValue({ minVersion: min, features: { community: false } }).mapValue && (toValue({ minVersion: min, features: { community: false } }).mapValue as { fields: object }).fields } }));
  const config = createFirestoreRemoteConfig(db, keyValue);
  const seen: (string | null)[] = [];
  config.observeConfig((c) => seen.push(c.minVersion));
  config.observeConfig((c) => c.features.community);
  await settle();
  expect(seen).toEqual([null, '1.2.0']);
  expect(calls).toEqual([{ url: 'https://firestore.googleapis.com/v1/projects/demo/databases/(default)/documents/app-config/current', method: 'GET', body: undefined, auth: 'Bearer token-A' }]);
  comeBack();
  expect(calls).toHaveLength(1);
  min = '1.3.0';
  state.now += 10 * 60 * 1000;
  comeBack();
  await settle();
  expect(seen.at(-1)).toBe('1.3.0');
});

it('a refused read keeps the last copy, and everything on without one', async () => {
  const { db, keyValue } = setup(() => ({ status: 403 }));
  const seen: unknown[] = [];
  createFirestoreRemoteConfig(db, keyValue).observeConfig((c) => seen.push(c.features));
  await settle();
  expect(seen).toEqual([{ videos: true, community: true, widget: true, drugs: true }]);
});

it('without connection it waits on the phone and goes by itself, only with the same session', async () => {
  let answer: Answer = 'offline';
  const { db, calls, keyValue, state, comeBack } = setup(() => answer);
  expect(await db.create('feedback/f1', { text: 'hola', sentAt: 5 })).toBe('waiting');
  expect(db.isWaiting('feedback/f1')).toBe(true);
  answer = { status: 200 };
  state.uid = 'B';
  comeBack();
  await settle();
  expect(calls).toHaveLength(1);
  state.uid = 'A';
  jest.advanceTimersByTime(30_000);
  await settle();
  expect(calls[1]).toMatchObject({ url: expect.stringContaining('/documents/feedback?documentId=f1'), method: 'POST' });
  expect(JSON.parse(calls[1].body!)).toEqual({ fields: { text: { stringValue: 'hola' }, sentAt: { integerValue: '5' } } });
  expect(db.isWaiting('feedback/f1')).toBe(false);
  expect(keyValue.get(WAITING_KEY)).toBeNull();
});

it.each([
  [409, 'sent'],
  [403, 'rejected'],
  [503, 'waiting'],
])('%s → %s', async (status, delivery) => expect(await setup(() => ({ status })).db.create('event-signups/e_A', { uid: 'A' })).toBe(delivery));
