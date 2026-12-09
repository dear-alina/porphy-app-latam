import type { Unsubscribe } from './local-db';

// Who is signed in on this phone (ADR-006, RC03): Identity Platform with Google or a link sent by
// email, never a code or a password. The adapter gives the uid and the account's email, which lives in
// memory only, to show «Entraste con …»: it is never written to the phone or to the profile. Name and
// photo are never read. The address a sign-in link was sent to waits on the phone until the link is opened.
export type SessionUser = { uid: string; email: string | null };

// `cancelled` is the person closing the Google account picker: not an error. `needsEmail` means the
// link was opened where the address it was sent to is unknown (another phone, cleared data).
export type SignInOutcome = { status: 'signedIn' } | { status: 'cancelled' } | { status: 'needsEmail' } | { status: 'failed'; code: string };
export type SendLinkOutcome = { status: 'sent' } | { status: 'failed'; code: string };

export type Session = {
  // The same object while nothing changed, as useSyncExternalStore requires.
  current(): SessionUser | null;
  subscribe(listener: () => void): Unsubscribe;
  // The uid of the active session. Protected screens always have one.
  uid(): string;
  deviceId(): string;
  signInWithGoogle(): Promise<SignInOutcome>;
  sendEmailLink(email: string): Promise<SendLinkOutcome>;
  pendingEmail(): string | null;
  completeEmailLink(url: string, email?: string): Promise<SignInOutcome>;
  // The Identity Platform token of the active session, for our own REST services. The SDK renews it when
  // it is about to expire; without network and an expired token, it rejects.
  idToken(): Promise<string>;
  signOut(): Promise<void>;
  // Leaves the phone as new after the account is deleted or the session is closed from another phone
  // (RF-08, RF-09): signs out, empties the Firestore cache and the photos, and keeps only the appearance
  // and the notice the sign-in screen shows once. The native adapter then restarts the app.
  deleteLocalData(notice: LocalDataNotice): Promise<void>;
};

// Why the phone was emptied: the sign-in screen shows «Tu cuenta se borró.» or «Se cerró tu sesión desde otro celular.».
export type LocalDataNotice = 'deleted' | 'closed';
export const ACCESS_NOTICE_KEY = 'access.notice';
// The only values that survive deleteLocalData: the light or dark choice, and the notice.
export const KEPT_ON_DELETE = ['appearance', ACCESS_NOTICE_KEY] as const;

export const PENDING_EMAIL_KEY = 'session.pendingEmail';
export const DEVICE_ID_KEY = 'session.deviceId';

export function requireUid(user: SessionUser | null): string {
  if (!user) throw new Error('No active session: this screen must be behind the sign-in guard');
  return user.uid;
}
