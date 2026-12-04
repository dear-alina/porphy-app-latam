import { innerSignInLink } from './email-link';

const HOST = 'https://porphyapp-latam.firebaseapp.com';
const ACTION = `${HOST}/__/auth/action?apiKey=AIzaX&mode=signIn&oobCode=OOB123&continueUrl=${HOST}&lang=es`;

describe('innerSignInLink', () => {
  it('unwraps the Hosting link into the action link Firebase checks', () => {
    expect(innerSignInLink(`${HOST}/__/auth/links?link=${encodeURIComponent(ACTION)}`)).toBe(ACTION);
  });

  it('keeps a direct action link as it is', () => {
    expect(innerSignInLink(ACTION)).toBe(ACTION);
  });

  it('keeps any other address as it is', () => {
    expect(innerSignInLink(`${HOST}/otra?link=x`)).toBe(`${HOST}/otra?link=x`);
    expect(innerSignInLink(`${HOST}/__/auth/links`)).toBe(`${HOST}/__/auth/links`);
  });
});
