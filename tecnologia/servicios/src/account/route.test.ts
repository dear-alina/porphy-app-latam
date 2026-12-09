import request from 'supertest';
import { createApp } from '../app';
import { createFakeProvider } from '../light/fake-provider';
import { createMemoryAccountAdmin } from './memory-admin';

const TOKENS: Record<string, string> = { 'token-a': 'A', 'token-b': 'B' };

function setup() {
  const account = createMemoryAccountAdmin(() => new Date('2026-12-09T15:00:00.000Z'));
  account.seed('A', {
    docs: ['profile', 'days/2026-12-09', 'lesions/l1'],
    files: ['photos/A/foto-1'],
    devices: ['A1', 'B1', 'C1'],
  });
  account.seed('B', { docs: ['profile'], files: ['photos/B/foto-1'], devices: ['X'] });
  const verifyToken = async (token: string) => {
    const uid = TOKENS[token];
    if (!uid) throw new Error('token inválido');
    return { uid };
  };
  const app = createApp({ provider: createFakeProvider(), verifyToken, account });
  return { app, account };
}

describe('POST /v1/cuenta/borrado', () => {
  it('without a token it answers 401 and deletes nothing', async () => {
    const { app, account } = setup();
    const res = await request(app).post('/v1/cuenta/borrado');
    expect(res.status).toBe(401);
    expect(account.hasUser('A')).toBe(true);
    expect(account.docsOf('A')).not.toEqual([]);
  });

  it('deletes everything of the token account and nothing of another', async () => {
    const { app, account } = setup();
    const res = await request(app)
      .post('/v1/cuenta/borrado')
      .set('Authorization', 'Bearer token-a')
      .send({ uid: 'B' });
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ deleted: true });
    expect(account.docsOf('A')).toEqual([]);
    expect(account.filesOf('A')).toEqual([]);
    expect(account.hasUser('A')).toBe(false);
    expect(account.hasUser('B')).toBe(true);
    expect(account.filesOf('B')).toEqual(['photos/B/foto-1']);
  });

  it('answers 503 on a failure, and a second call finishes', async () => {
    const { app, account } = setup();
    account.failNext('storage');
    const first = await request(app).post('/v1/cuenta/borrado').set('Authorization', 'Bearer token-a');
    expect(first.status).toBe(503);
    expect(first.body).toEqual({ error: 'delete_failed', message: 'No pudimos borrar tu cuenta. Intenta otra vez.' });
    expect(account.docsOf('A')).toEqual([]);
    expect(account.hasUser('A')).toBe(true);

    const second = await request(app).post('/v1/cuenta/borrado').set('Authorization', 'Bearer token-a');
    expect(second.status).toBe(200);
    expect(account.filesOf('A')).toEqual([]);
    expect(account.hasUser('A')).toBe(false);
  });
});

describe('POST /v1/sesiones/cerrar-anteriores', () => {
  const close = (app: ReturnType<typeof setup>['app'], body: object, token = 'token-a') =>
    request(app).post('/v1/sesiones/cerrar-anteriores').set('Authorization', `Bearer ${token}`).send(body);

  it('without a token it answers 401 and closes nothing', async () => {
    const { app, account } = setup();
    const res = await request(app).post('/v1/sesiones/cerrar-anteriores').send({ deviceId: 'A1' });
    expect(res.status).toBe(401);
    expect(account.deviceOf('A', 'B1')).toEqual({});
  });

  it('closes only the target', async () => {
    const { app, account } = setup();
    const res = await close(app, { deviceId: 'A1', target: 'B1' });
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ closed: ['B1'] });
    expect(account.deviceOf('A', 'B1')?.closedAt).toBe('2026-12-09T15:00:00.000Z');
    expect(account.deviceOf('A', 'C1')).toEqual({});
  });

  it('without a target closes the others but never the caller', async () => {
    const { app, account } = setup();
    const res = await close(app, { deviceId: 'A1' });
    expect(res.body).toEqual({ closed: ['B1', 'C1'] });
    expect(account.deviceOf('A', 'A1')).toEqual({});
  });

  it('answers 400 if the target is the caller, and nothing changes', async () => {
    const { app, account } = setup();
    const res = await close(app, { deviceId: 'A1', target: 'A1' });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('same_device');
    expect(account.deviceOf('A', 'A1')).toEqual({});
    expect(account.deviceOf('A', 'B1')).toEqual({});
  });

  it('answers 400 without deviceId', async () => {
    const { app } = setup();
    const res = await close(app, {});
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'missing_device', message: expect.any(String) });
  });

  it('answers 400 with a target that is not a text', async () => {
    const { app } = setup();
    const res = await close(app, { deviceId: 'A1', target: 5 });
    expect(res.status).toBe(400);
  });

  it('only touches the devices of the token account', async () => {
    const { app, account } = setup();
    await close(app, { deviceId: 'A1', target: 'X' });
    expect(account.deviceOf('B', 'X')).toEqual({});
  });

  it('answers 503 if closing fails', async () => {
    const { app, account } = setup();
    account.closeDevices = async () => {
      throw new Error('Firestore no responde');
    };
    const res = await close(app, { deviceId: 'A1' });
    expect(res.status).toBe(503);
    expect(res.body.error).toBe('close_failed');
  });
});
