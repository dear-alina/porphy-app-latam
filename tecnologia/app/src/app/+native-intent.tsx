import Constants from 'expo-constants';
import { Linking } from 'react-native';
import { emailLinkRoute } from '@/features/sign-in';

const linkHost = (Constants.expoConfig?.extra?.auth as { linkHost?: string } | undefined)?.linkHost;

// Expo Router waits only 150 ms for Android's initial URL (fork/getInitialURLWithTimeout). On a slow
// cold start it gives up and passes the root («porphyapp:///»), and the email link that opened the app
// is lost: seen on the phone on 03-12-2026. When the app starts at the root, the URL is asked again,
// with more patience.
const INITIAL_URL_WAIT_MS = 3000;

function isRoot(path: string): boolean {
  return /^([a-z][a-z0-9+.-]*:\/\/\/?)?\/?$/i.test(path);
}

function initialUrl(): Promise<string | null | undefined> {
  return Promise.race([Linking.getInitialURL(), new Promise<null>((resolve) => setTimeout(() => resolve(null), INITIAL_URL_WAIT_MS))]);
}

// Every link that opens the app passes through here. The email sign-in link is sent to the screen
// that completes it; any other path goes on unchanged. Never throw: a crash here would block the app.
export async function redirectSystemPath({ path, initial }: { path: string; initial: boolean }): Promise<string> {
  try {
    const route = emailLinkRoute(path, linkHost);
    if (route) return route;
    if (initial && isRoot(path)) {
      const url = await initialUrl();
      if (url) return emailLinkRoute(url, linkHost) ?? path;
    }
    return path;
  } catch {
    return path;
  }
}
