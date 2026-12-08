import { CACHE_TTL_MS, createCachedProvider } from './cache';
import { createFakeProvider } from './fake-provider';

const lima = { lat: -12.1, lon: -77 };

describe('cache by cell and day', () => {
  it('1,000 simultaneous requests for the same cell make a single query', async () => {
    const fake = createFakeProvider();
    const cached = createCachedProvider(fake);

    const readings = await Promise.all(Array.from({ length: 1000 }, () => cached.today(lima)));

    expect(fake.calls).toBe(1);
    expect(new Set(readings).size).toBe(1);
  });

  it('the TTL is 15 minutes', () => {
    expect(CACHE_TTL_MS).toBe(15 * 60 * 1000);
  });

  it('after 16 minutes it queries the provider again', async () => {
    let at = new Date('2026-12-04T14:00:00Z');
    const fake = createFakeProvider({ now: () => at });
    const cached = createCachedProvider(fake, { now: () => at });

    await cached.today(lima);
    at = new Date(at.getTime() + 16 * 60 * 1000);
    const reading = await cached.today(lima);
    expect(fake.calls).toBe(2);
    expect(reading.fetchedAt).toBe(at.toISOString());
  });

  it('within the TTL it answers from the cache, then queries again', async () => {
    let at = new Date('2026-12-04T14:00:00Z');
    const fake = createFakeProvider({ now: () => at });
    const cached = createCachedProvider(fake, { now: () => at });

    await cached.today(lima);
    at = new Date(at.getTime() + CACHE_TTL_MS - 1);
    await cached.today(lima);
    expect(fake.calls).toBe(1);

    at = new Date(at.getTime() + 1);
    await cached.today(lima);
    expect(fake.calls).toBe(2);
    expect(cached.size()).toBe(1);
  });

  it('different cells do not share the query', async () => {
    const fake = createFakeProvider();
    const cached = createCachedProvider(fake);
    await Promise.all([cached.today(lima), cached.today({ lat: -16.4, lon: -71.5 })]);
    expect(fake.calls).toBe(2);
  });

  it('a failure is not cached', async () => {
    const failing = createFakeProvider({ fails: true });
    const cached = createCachedProvider(failing);
    await expect(cached.today(lima)).rejects.toThrow();
    await expect(cached.today(lima)).rejects.toThrow();
    expect(failing.calls).toBe(2);
    expect(cached.size()).toBe(0);
  });
});
