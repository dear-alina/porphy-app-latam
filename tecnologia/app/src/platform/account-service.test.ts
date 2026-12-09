import { AccountServiceError } from './account-service';
import { createHttpAccountService } from './account-service.http';
import { createMemoryAccountService } from './account-service.memory';

const json = (status: number, body: object) =>
  ({ ok: status >= 200 && status < 300, status, json: async () => body }) as Response;

function setup(answer: (url: string, init: RequestInit) => Promise<Response>, timeoutMs = 50) {
  const fetchMock = jest.fn(answer);
  const service = createHttpAccountService({
    servicesUrl: 'https://servicios.test/',
    idToken: async () => 'token-1',
    deviceId: () => 'device-a',
    fetch: fetchMock as unknown as typeof fetch,
    timeoutMs,
  });
  return { service, fetchMock };
}

const reasonOf = async (promise: Promise<unknown>) => {
  try {
    await promise;
  } catch (error) {
    return (error as AccountServiceError).reason;
  }
  throw new Error('it did not reject');
};

describe('HTTP account service', () => {
  it('deletes with the token and resolves on 200', async () => {
    const { service, fetchMock } = setup(async () => json(200, { deleted: true }));
    await expect(service.deleteAccount()).resolves.toBeUndefined();
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://servicios.test/v1/cuenta/borrado');
    expect(init.method).toBe('POST');
    expect(init.headers).toMatchObject({ Authorization: 'Bearer token-1' });
  });

  it('closes a phone sending this phone and the target', async () => {
    const { service, fetchMock } = setup(async () => json(200, { closed: ['device-b'] }));
    await expect(service.closeDevices('device-b')).resolves.toEqual(['device-b']);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://servicios.test/v1/sesiones/cerrar-anteriores');
    expect(JSON.parse(init.body as string)).toEqual({ deviceId: 'device-a', target: 'device-b' });
  });

  it('401 is unauthorized', async () => {
    const { service } = setup(async () => json(401, { error: 'unauthenticated' }));
    expect(await reasonOf(service.deleteAccount())).toBe('unauthorized');
  });

  it('503 is unavailable', async () => {
    const { service } = setup(async () => json(503, { error: 'delete_failed' }));
    expect(await reasonOf(service.deleteAccount())).toBe('unavailable');
  });

  it('without a connection it is offline', async () => {
    const { service } = setup(async () => {
      throw new TypeError('Network request failed');
    });
    expect(await reasonOf(service.closeDevices('device-b'))).toBe('offline');
  });

  it('a server that takes too long is a timeout', async () => {
    const { service } = setup(
      (_url, init) =>
        new Promise((_resolve, reject) => {
          init.signal?.addEventListener('abort', () => reject(new Error('aborted')));
        }),
      20,
    );
    expect(await reasonOf(service.deleteAccount())).toBe('timeout');
  });
});

describe('memory account service', () => {
  it('fails once when asked, then works', async () => {
    const service = createMemoryAccountService();
    service.failNext('offline');
    expect(await reasonOf(service.closeDevices('b'))).toBe('offline');
    await expect(service.closeDevices('b')).resolves.toEqual(['b']);
    await service.deleteAccount();
    expect(service.deleted).toBe(1);
  });
});
