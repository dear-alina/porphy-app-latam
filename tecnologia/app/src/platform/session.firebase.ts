import {
  getAuth,
  getIdToken,
  GoogleAuthProvider,
  isSignInWithEmailLink,
  onAuthStateChanged,
  sendSignInLinkToEmail,
  signInWithCredential,
  signInWithEmailLink,
  signOut,
} from '@react-native-firebase/auth';
import { GoogleSignin, isCancelledResponse, isErrorWithCode, statusCodes } from '@react-native-google-signin/google-signin';
import { randomUUID } from 'expo-crypto';
import { innerSignInLink } from './email-link';
import type { KeyValue } from './key-value';
import { DEVICE_ID_KEY, PENDING_EMAIL_KEY, requireUid, type Session, type SessionUser } from './session';

// Values app.config.ts reads from google-services.json at build time; nothing is hard-coded here.
export type FirebaseAuthConfig = { linkHost: string; webClientId: string; androidPackage: string };

function errorCode(error: unknown): string {
  if (isErrorWithCode(error)) return String(error.code);
  if (typeof error === 'object' && error !== null && 'code' in error) return String((error as { code: unknown }).code);
  return 'unknown';
}

// Identity Platform through Firebase Auth on the patient project. Adapted from the English app's
// gateway (porphy-app, data/session/firebase-session-gateway.ts), without account deletion yet.
export function createFirebaseSession(kv: KeyValue, config: FirebaseAuthConfig): Session {
  // Google is asked for the email only; Firebase needs the ID token, hence the web client id.
  GoogleSignin.configure({ webClientId: config.webClientId, scopes: ['email'] });
  const auth = getAuth();

  type AuthUser = { uid: string; email: string | null } | null | undefined;
  const toUser = (next: AuthUser): SessionUser | null => (next ? { uid: next.uid, email: next.email ?? null } : null);
  let user = toUser(auth.currentUser);
  const listeners = new Set<() => void>();
  // The native SDK restores the saved user without network (RNF-13): start-up never waits for it.
  onAuthStateChanged(auth, (next) => {
    if (next?.uid === user?.uid && (next?.email ?? null) === (user?.email ?? null)) return;
    user = toUser(next);
    listeners.forEach((l) => l());
  });

  let deviceId = kv.get<string>(DEVICE_ID_KEY);
  if (!deviceId) {
    deviceId = randomUUID();
    kv.set(DEVICE_ID_KEY, deviceId);
  }
  const phoneId = deviceId;

  return {
    current: () => user,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    uid: () => requireUid(user),
    deviceId: () => phoneId,
    async signInWithGoogle() {
      try {
        await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
        const response = await GoogleSignin.signIn();
        if (isCancelledResponse(response)) return { status: 'cancelled' };
        const idToken = response.data.idToken;
        if (!idToken) return { status: 'failed', code: 'no-id-token' };
        await signInWithCredential(auth, GoogleAuthProvider.credential(idToken));
        return { status: 'signedIn' };
      } catch (error) {
        if (isErrorWithCode(error) && error.code === statusCodes.IN_PROGRESS) return { status: 'cancelled' };
        return { status: 'failed', code: errorCode(error) };
      }
    },
    async sendEmailLink(email) {
      try {
        // No linkDomain: Auth uses the project's default Hosting domain for the link.
        await sendSignInLinkToEmail(auth, email, {
          url: `https://${config.linkHost}`,
          handleCodeInApp: true,
          android: { packageName: config.androidPackage, installApp: false },
        });
        kv.set(PENDING_EMAIL_KEY, email);
        return { status: 'sent' };
      } catch (error) {
        return { status: 'failed', code: errorCode(error) };
      }
    },
    pendingEmail: () => kv.get<string>(PENDING_EMAIL_KEY),
    async completeEmailLink(url, email) {
      try {
        const link = innerSignInLink(url);
        const isLink = await isSignInWithEmailLink(auth, link);
        const address = email ?? kv.get<string>(PENDING_EMAIL_KEY);
        if (!isLink) return { status: 'failed', code: 'not-a-sign-in-link' };
        if (!address) return { status: 'needsEmail' };
        await signInWithEmailLink(auth, address, link);
        kv.remove(PENDING_EMAIL_KEY);
        return { status: 'signedIn' };
      } catch (error) {
        return { status: 'failed', code: errorCode(error) };
      }
    },
    async idToken() {
      const current = auth.currentUser;
      if (!current) throw new Error('No active session');
      return getIdToken(current);
    },
    async signOut() {
      await GoogleSignin.signOut().catch(() => {});
      await signOut(auth);
    },
  };
}
