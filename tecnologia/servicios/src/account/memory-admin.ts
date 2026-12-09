import { AccountAdminError, type AccountAdmin } from './admin';

type Step = 'firestore' | 'storage' | 'auth';

/**
 * The in-memory double of `AccountAdmin`, for the route tests. It holds documents, files, accounts and devices per
 * uid, and can fail once at a given step to test the retry.
 */
export function createMemoryAccountAdmin(now: () => Date = () => new Date()) {
  const docs = new Map<string, Set<string>>();
  const files = new Map<string, Set<string>>();
  const users = new Set<string>();
  const devices = new Map<string, Map<string, { closedAt?: string }>>();
  let failOnce: Step | undefined;

  const failIf = (step: Step) => {
    if (failOnce === step) {
      failOnce = undefined;
      throw new AccountAdminError(`Falló el paso ${step}.`);
    }
  };

  const admin: AccountAdmin & {
    seed(uid: string, data: { docs?: string[]; files?: string[]; devices?: string[] }): void;
    failNext(step: Step): void;
    docsOf(uid: string): string[];
    filesOf(uid: string): string[];
    hasUser(uid: string): boolean;
    deviceOf(uid: string, id: string): { closedAt?: string } | undefined;
  } = {
    seed(uid, data) {
      users.add(uid);
      docs.set(uid, new Set(data.docs ?? []));
      files.set(uid, new Set(data.files ?? []));
      devices.set(uid, new Map((data.devices ?? []).map((id) => [id, {}])));
      for (const id of data.devices ?? []) docs.get(uid)!.add(`devices/${id}`);
    },
    failNext(step) {
      failOnce = step;
    },
    docsOf: (uid) => [...(docs.get(uid) ?? [])],
    filesOf: (uid) => [...(files.get(uid) ?? [])],
    hasUser: (uid) => users.has(uid),
    deviceOf: (uid, id) => devices.get(uid)?.get(id),

    async deleteAccount(uid) {
      failIf('firestore');
      docs.delete(uid);
      devices.delete(uid);
      failIf('storage');
      files.delete(uid);
      failIf('auth');
      users.delete(uid);
    },

    async closeDevices(uid, callerDevice, target) {
      const own = devices.get(uid) ?? new Map<string, { closedAt?: string }>();
      const at = now().toISOString();
      const closed: string[] = [];
      for (const [id, device] of own) {
        if (id === callerDevice || device.closedAt) continue;
        if (target !== undefined && id !== target) continue;
        device.closedAt = at;
        closed.push(id);
      }
      return closed;
    },
  };
  return admin;
}
