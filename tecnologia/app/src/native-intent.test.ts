import { Linking } from 'react-native';
import { redirectSystemPath } from '@/app/+native-intent';
import { clearPendingEmailLink, pendingEmailLink } from '@/features/sign-in/email-link-route';

const HOST = 'porphyapp-latam.firebaseapp.com';
const ACTION = `https://${HOST}/__/auth/action?apiKey=AIzaX&mode=signIn&oobCode=OOB123&continueUrl=https://${HOST}&lang=es`;
const LINK = `https://${HOST}/__/auth/links?link=${encodeURIComponent(ACTION)}`;

jest.mock('expo-constants', () => ({ expoConfig: { extra: { auth: { linkHost: 'porphyapp-latam.firebaseapp.com' } } } }));

afterEach(() => {
  clearPendingEmailLink();
  jest.restoreAllMocks();
});

describe('redirectSystemPath', () => {
  it('routes the email link to the screen that completes it', async () => {
    expect(await redirectSystemPath({ path: LINK, initial: true })).toBe('/sign-in-complete');
    expect(pendingEmailLink()).toBe(LINK);
  });

  // Bug of 03-12-2026: on a slow cold start Expo Router gave up on the initial URL after 150 ms and
  // passed the root, so the email link was lost.
  it('asks Android again when a cold start arrives at the root', async () => {
    jest.spyOn(Linking, 'getInitialURL').mockResolvedValue(LINK);
    expect(await redirectSystemPath({ path: 'porphyapp:///', initial: true })).toBe('/sign-in-complete');
    expect(pendingEmailLink()).toBe(LINK);
  });

  it('a normal start from the icon stays at the root', async () => {
    jest.spyOn(Linking, 'getInitialURL').mockResolvedValue(null);
    expect(await redirectSystemPath({ path: 'porphyapp:///', initial: true })).toBe('porphyapp:///');
    expect(pendingEmailLink()).toBeNull();
  });

  it('any other link goes on unchanged', async () => {
    expect(await redirectSystemPath({ path: '/legal', initial: false })).toBe('/legal');
  });
});
