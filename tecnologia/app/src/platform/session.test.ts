import { createMemoryKeyValue } from './key-value.memory';
import { createMemoryServices } from './services.memory';
import { ACCESS_NOTICE_KEY } from './session';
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

describe('memory deleteLocalData', () => {
  it('signs out, keeps only the appearance and the notice, and empties the other doubles', async () => {
    const keyValue = createMemoryKeyValue({ appearance: 'dark', 'profile.type': 'pct', 'photos.pending': ['p1'] });
    const emptied = jest.fn();
    const session = createMemorySession({ keyValue, onDeleteLocalData: emptied });

    await session.deleteLocalData('closed');

    expect(session.current()).toBeNull();
    expect(emptied).toHaveBeenCalledTimes(1);
    expect(keyValue.get('appearance')).toBe('dark');
    expect(keyValue.get(ACCESS_NOTICE_KEY)).toBe('closed');
    expect(keyValue.get('profile.type')).toBeNull();
    expect(keyValue.get('photos.pending')).toBeNull();
    expect(session.deletedWith).toEqual(['closed']);
  });

  it('in the memory services, the documents and the photos are gone', async () => {
    const services = createMemoryServices({ type: 'PCT' });
    await services.camera.files.save('memory://shot-1');
    await services.session.deleteLocalData('deleted');
    expect(services.localDb.peek('patients/synthetic-patient-01')).toBeNull();
    expect(services.camera.stored.size).toBe(0);
    expect(services.keyValue.get(ACCESS_NOTICE_KEY)).toBe('deleted');
  });
});
