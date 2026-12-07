import { createMemorySession } from './session.memory';

describe('memory session token', () => {
  it('gives a synthetic token for the signed-in account', async () => {
    const session = createMemorySession({ uid: 'u-1' });
    await expect(session.idToken()).resolves.toBe('synthetic-token-u-1');
  });

  it('rejects without a session', async () => {
    const session = createMemorySession({ signedIn: false });
    await expect(session.idToken()).rejects.toThrow('No active session');
  });
});
