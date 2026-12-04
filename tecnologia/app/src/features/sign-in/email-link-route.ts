// The email sign-in link opens on the project's Hosting domain, under /__/auth/links. Expo Router
// would look for that path as a screen; it is sent to the screen that completes the sign-in instead.
// The link itself waits in a mailbox in memory, never in the route's URL: Expo Router decodes a route
// parameter twice, which splits the link inside (`…/__/auth/action?apiKey…&mode=signIn&oobCode…`) at
// its first `&`, and Firebase then no longer sees a sign-in link. +native-intent and the screen run
// in the same JavaScript process, so the mailbox is enough.
export const EMAIL_LINK_PATH = '/__/auth/links';
export const COMPLETE_ROUTE = '/sign-in-complete';

let pending: string | null = null;

// Called by +native-intent for every link that opens the app: an email sign-in link is kept whole and
// the app goes to the screen that completes it; any other link is left alone (null).
export function emailLinkRoute(path: string, linkHost: string | undefined): string | null {
  if (!path.includes(EMAIL_LINK_PATH)) return null;
  pending = path.startsWith('/') && linkHost ? `https://${linkHost}${path}` : path;
  return COMPLETE_ROUTE;
}

// The last sign-in link that opened the app, whole. It stays until a newer one replaces it or the
// sign-in completes, so a screen that renders twice reads the same link.
export function pendingEmailLink(): string | null {
  return pending;
}

export function clearPendingEmailLink(): void {
  pending = null;
}
