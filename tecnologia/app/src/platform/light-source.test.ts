import { createHttpLightSource, LightUnavailableError } from './light-source.http';

const cell = { lat: -12.1, lon: -77 };
const reading = { cell, date: '2026-12-04', uvMax: 7 };

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
}

describe('HTTP light source', () => {
  it('asks GET /v1/luz for the cell with the session token', async () => {
    const fetch = jest.fn(async (_url: string, _init?: RequestInit) => json(reading));
    const source = createHttpLightSource({
      servicesUrl: 'https://luz.example.run.app/',
      idToken: async () => 'tok',
      fetch: fetch as unknown as typeof globalThis.fetch,
    });

    await expect(source.today(cell)).resolves.toEqual(reading);
    expect(fetch.mock.calls[0][0]).toBe('https://luz.example.run.app/v1/luz?lat=-12.1&lon=-77.0');
    expect(fetch.mock.calls[0][1]?.headers).toEqual({ Authorization: 'Bearer tok' });
  });

  it('a 401 is a failure of the light', async () => {
    const fetch = jest.fn(async () => json({ error: 'unauthenticated' }, 401));
    const source = createHttpLightSource({ servicesUrl: 'https://x', idToken: async () => 'old', fetch: fetch as unknown as typeof globalThis.fetch });
    await expect(source.today(cell)).rejects.toBeInstanceOf(LightUnavailableError);
  });

  it('gives up after the timeout', async () => {
    const fetch = jest.fn(
      (_url: string, init?: RequestInit) =>
        new Promise<Response>((_resolve, reject) => init?.signal?.addEventListener('abort', () => reject(new Error('aborted')))),
    );
    const source = createHttpLightSource({
      servicesUrl: 'https://x',
      idToken: async () => 'tok',
      fetch: fetch as unknown as typeof globalThis.fetch,
      timeoutMs: 10,
    });
    await expect(source.today(cell)).rejects.toThrow('timed out');
  });

  it('without a token it fails without calling', async () => {
    const fetch = jest.fn();
    const source = createHttpLightSource({
      servicesUrl: 'https://x',
      idToken: async () => {
        throw new Error('No active session');
      },
      fetch: fetch as unknown as typeof globalThis.fetch,
    });
    await expect(source.today(cell)).rejects.toBeInstanceOf(LightUnavailableError);
    expect(fetch).not.toHaveBeenCalled();
  });
});
