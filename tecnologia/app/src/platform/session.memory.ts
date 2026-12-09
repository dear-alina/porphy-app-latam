import type { KeyValue } from './key-value';
import { createMemoryKeyValue } from './key-value.memory';
import {
  ACCESS_NOTICE_KEY,
  KEPT_ON_DELETE,
  PENDING_EMAIL_KEY,
  requireUid,
  type LocalDataNotice,
  type SendLinkOutcome,
  type Session,
  type SessionUser,
  type SignInOutcome,
} from './session';

// The double of the session, for tests, the web preview and Expo Go. Each next* call programs the
// outcome of the following attempt; otherwise every attempt succeeds.
export type MemorySession = Session & {
  nextGoogle(outcome: SignInOutcome): void;
  nextSend(outcome: SendLinkOutcome): void;
  nextComplete(outcome: SignInOutcome): void;
  readonly sentTo: string[];
  // Every link completeEmailLink received, as it arrived.
  readonly completedWith: string[];
  // Every notice deleteLocalData received.
  readonly deletedWith: LocalDataNotice[];
};

export function createMemorySession(
  opts: {
    keyValue?: KeyValue;
    signedIn?: boolean;
    uid?: string;
    email?: string;
    deviceId?: string;
    // Empties the other doubles (the documents and the photos), as the adapter empties the Firestore cache.
    onDeleteLocalData?: () => void;
  } = {},
): MemorySession {
  const kv = opts.keyValue ?? createMemoryKeyValue();
  const uid = opts.uid ?? 'synthetic-patient-01';
  const deviceId = opts.deviceId ?? 'synthetic-device-01';
  const googleEmail = opts.email ?? 'paciente.sintetico@correo.pe';
  let user: SessionUser | null = opts.signedIn === false ? null : { uid, email: googleEmail };
  const listeners = new Set<() => void>();
  const sentTo: string[] = [];
  const completedWith: string[] = [];
  const deletedWith: LocalDataNotice[] = [];
  let google: SignInOutcome | null = null;
  let send: SendLinkOutcome | null = null;
  let complete: SignInOutcome | null = null;

  const setUser = (next: SessionUser | null) => {
    user = next;
    listeners.forEach((l) => l());
  };
  const take = <T>(value: T | null, reset: () => void): T | null => {
    reset();
    return value;
  };

  return {
    current: () => user,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    uid: () => requireUid(user),
    deviceId: () => deviceId,
    async signInWithGoogle() {
      const outcome = take(google, () => (google = null)) ?? { status: 'signedIn' };
      if (outcome.status === 'signedIn') setUser({ uid, email: googleEmail });
      return outcome;
    },
    async sendEmailLink(email) {
      const outcome = take(send, () => (send = null)) ?? { status: 'sent' };
      if (outcome.status === 'sent') {
        sentTo.push(email);
        kv.set(PENDING_EMAIL_KEY, email);
      }
      return outcome;
    },
    pendingEmail: () => kv.get<string>(PENDING_EMAIL_KEY),
    async completeEmailLink(url, email) {
      completedWith.push(url);
      const address = email ?? kv.get<string>(PENDING_EMAIL_KEY);
      if (!address) return { status: 'needsEmail' };
      const outcome = take(complete, () => (complete = null)) ?? { status: 'signedIn' };
      if (outcome.status === 'signedIn') {
        kv.remove(PENDING_EMAIL_KEY);
        setUser({ uid, email: address });
      }
      return outcome;
    },
    async idToken() {
      return `synthetic-token-${requireUid(user)}`;
    },
    async signOut() {
      setUser(null);
    },
    async deleteLocalData(notice) {
      deletedWith.push(notice);
      setUser(null);
      opts.onDeleteLocalData?.();
      kv.clearAll(KEPT_ON_DELETE);
      kv.set(ACCESS_NOTICE_KEY, notice);
    },
    nextGoogle: (outcome) => (google = outcome),
    nextSend: (outcome) => (send = outcome),
    nextComplete: (outcome) => (complete = outcome),
    sentTo,
    completedWith,
    deletedWith,
  };
}
