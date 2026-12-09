import request from 'supertest';
import { createMemoryAccountAdmin } from './account/memory-admin';
import { createApp } from './app';
import { createCachedProvider } from './light/cache';
import { createFakeProvider } from './light/fake-provider';

const VALID = 'token-valido';

function setup(options: { fails?: boolean } = {}) {
  const fake = createFakeProvider({ fails: options.fails });
  const verifyToken = jest.fn(async (token: string) => {
    if (token !== VALID) throw new Error('token inválido');
    return { uid: 'u1' };
  });
  const app = createApp({ provider: createCachedProvider(fake), verifyToken, account: createMemoryAccountAdmin() });
  return { app, fake, verifyToken };
}

describe('GET /v1/luz', () => {
  it('without a token it answers 401 and does not ask the provider', async () => {
    const { app, fake } = setup();
    const res = await request(app).get('/v1/luz?lat=-12.1&lon=-77.0');
    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: 'unauthenticated', message: expect.any(String) });
    expect(fake.calls).toBe(0);
  });

  it('with an invalid or expired token it answers 401', async () => {
    const { app, fake } = setup();
    const res = await request(app).get('/v1/luz?lat=-12.1&lon=-77.0').set('Authorization', 'Bearer otro');
    expect(res.status).toBe(401);
    expect(fake.calls).toBe(0);
  });

  it('with out-of-range coordinates it answers 400 naming which one', async () => {
    const { app } = setup();
    const res = await request(app).get('/v1/luz?lat=120&lon=-77.0').set('Authorization', `Bearer ${VALID}`);
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('invalid_coordinates');
    expect(res.body.message).toMatch(/lat/);
  });

  it('with a valid token it answers 200 with today\'s light and Cache-Control', async () => {
    const { app } = setup();
    const res = await request(app).get('/v1/luz?lat=-12.1&lon=-77.0').set('Authorization', `Bearer ${VALID}`);
    expect(res.status).toBe(200);
    expect(res.headers['cache-control']).toBe('private, max-age=900');
    expect(res.body).toMatchObject({
      cell: { lat: -12.1, lon: -77 },
      timezone: 'America/Lima',
      uvMax: 9,
      level: 'high',
      peak: { level: 'high', from: '10:00', to: '15:00' },
      source: 'Open-Meteo',
    });
    expect(res.body.hourly).toHaveLength(24);
    expect(res.body.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(res.body.fetchedAt).toEqual(expect.any(String));
  });

  it('two nearby points give the same cell and a single query', async () => {
    const { app, fake } = setup();
    const auth = { Authorization: `Bearer ${VALID}` };
    const a = await request(app).get('/v1/luz?lat=-12.12&lon=-77.03').set(auth);
    const b = await request(app).get('/v1/luz?lat=-12.08&lon=-77.01').set(auth);
    expect(a.body.cell).toEqual({ lat: -12.1, lon: -77 });
    expect(b.body).toEqual(a.body);
    expect(fake.calls).toBe(1);
  });

  it('if the provider fails it answers 503 without making data up', async () => {
    const { app } = setup({ fails: true });
    const res = await request(app).get('/v1/luz?lat=-12.1&lon=-77.0').set('Authorization', `Bearer ${VALID}`);
    expect(res.status).toBe(503);
    expect(res.body).toEqual({ error: 'provider_unavailable', message: expect.any(String) });
  });

  it('an unknown route answers 404', async () => {
    const { app } = setup();
    const res = await request(app).get('/otra');
    expect(res.status).toBe(404);
  });
});
