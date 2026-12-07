import lima from './__fixtures__/open-meteo-lima.json';
import { createFakeProvider } from './fake-provider';
import { localDate } from './local-date';
import { createOpenMeteoProvider } from './open-meteo';
import { ProviderError, uvLevel } from './provider';

const cell = { lat: -12.1, lon: -77 };
const fetchedAt = new Date('2026-12-04T14:12:00Z');

function respondWith(body: unknown, status = 200) {
  return jest.fn(async (_url: URL | string | Request, _init?: RequestInit) =>
    new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } }),
  );
}

describe('Open-Meteo provider', () => {
  it('builds today\'s reading from the recorded Lima response', async () => {
    const fetch = respondWith(lima);
    const provider = createOpenMeteoProvider({ fetch: fetch as unknown as typeof globalThis.fetch, now: () => fetchedAt });

    const reading = await provider.today(cell);

    expect(reading).toMatchObject({
      cell,
      date: '2026-12-04',
      timezone: 'America/Lima',
      uvMax: 9,
      level: 'high',
      peak: { level: 'high', from: '10:00', to: '15:00' },
      source: 'Open-Meteo',
      fetchedAt: '2026-12-04T14:12:00.000Z',
    });
    expect(reading.hourly).toHaveLength(24);
    expect(reading.hourly[12]).toBe(8.5);
  });

  it('asks only for the rounded cell, with hourly UV and automatic time zone', async () => {
    const fetch = respondWith(lima);
    await createOpenMeteoProvider({ fetch: fetch as unknown as typeof globalThis.fetch }).today(cell);

    const url = new URL(String(fetch.mock.calls[0][0]));
    expect(url.searchParams.get('latitude')).toBe('-12.1');
    expect(url.searchParams.get('longitude')).toBe('-77.0');
    expect(url.searchParams.get('hourly')).toBe('uv_index');
    expect(url.searchParams.get('daily')).toBe('uv_index_max');
    expect(url.searchParams.get('timezone')).toBe('auto');
    expect(fetch.mock.calls[0][1]?.signal).toBeInstanceOf(AbortSignal);
  });

  it('a provider error is a ProviderError', async () => {
    const fetch = respondWith({ error: true, reason: 'x' }, 400);
    await expect(
      createOpenMeteoProvider({ fetch: fetch as unknown as typeof globalThis.fetch }).today(cell),
    ).rejects.toBeInstanceOf(ProviderError);
  });

  it('an incomplete response is a ProviderError', async () => {
    const fetch = respondWith({ timezone: 'America/Lima', daily: { time: ['2026-12-04'] } });
    await expect(
      createOpenMeteoProvider({ fetch: fetch as unknown as typeof globalThis.fetch }).today(cell),
    ).rejects.toThrow('incompleta');
  });

  it('past the timeout it aborts with a ProviderError', async () => {
    const slow = jest.fn(
      (_url: URL | string | Request, init?: RequestInit) =>
        new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => reject(init.signal?.reason));
        }),
    );
    const provider = createOpenMeteoProvider({ fetch: slow as unknown as typeof globalThis.fetch, timeoutMs: 20 });
    await expect(provider.today(cell)).rejects.toBeInstanceOf(ProviderError);
  });
});

describe('scale and double', () => {
  it.each([
    [0, 'low'],
    [2, 'low'],
    [2.4, 'low'],
    [3, 'moderate'],
    [5, 'moderate'],
    [6, 'high'],
    [11, 'high'],
  ])('index %s → %s', (index, level) => {
    expect(uvLevel(index)).toBe(level);
  });

  it('the double gives fixed data with the cell\'s local date', async () => {
    const fake = createFakeProvider({ now: () => fetchedAt });
    const reading = await fake.today(cell);
    expect(reading).toMatchObject({ date: '2026-12-04', uvMax: 9, level: 'high' });
    expect(fake.calls).toBe(1);
  });

  it('the local date uses the cell\'s solar time', () => {
    // 03:00 UTC on the 5th is still the 4th in Lima (UTC-5).
    expect(localDate(cell, new Date('2026-12-05T03:00:00Z'))).toBe('2026-12-04');
  });
});
