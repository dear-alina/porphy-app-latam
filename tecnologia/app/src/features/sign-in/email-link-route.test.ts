import { clearPendingEmailLink, emailLinkRoute, pendingEmailLink } from './email-link-route';

const HOST = 'porphyapp-latam.firebaseapp.com';
const ACTION = `https://${HOST}/__/auth/action?apiKey=AIzaX&mode=signIn&oobCode=OOB123&continueUrl=https://${HOST}&lang=es`;
const LINK = `https://${HOST}/__/auth/links?link=${encodeURIComponent(ACTION)}`;

afterEach(clearPendingEmailLink);

describe('emailLinkRoute', () => {
  it('keeps the whole link in the mailbox and routes without it in the URL', () => {
    expect(emailLinkRoute(LINK, HOST)).toBe('/sign-in-complete');
    expect(pendingEmailLink()).toBe(LINK);
  });

  it('rebuilds the link when only the path arrives', () => {
    const path = LINK.slice(`https://${HOST}`.length);
    emailLinkRoute(path, HOST);
    expect(pendingEmailLink()).toBe(LINK);
  });

  it('leaves any other link alone', () => {
    expect(emailLinkRoute('/legal', HOST)).toBeNull();
    expect(pendingEmailLink()).toBeNull();
  });
});
