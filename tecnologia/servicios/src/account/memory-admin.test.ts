import { AccountAdminError } from './admin';
import { createMemoryAccountAdmin } from './memory-admin';

const NOW = new Date('2026-12-09T15:00:00.000Z');

function seeded() {
  const admin = createMemoryAccountAdmin(() => NOW);
  admin.seed('A', {
    docs: ['profile', 'days/2026-12-09', 'lesions/l1'],
    files: ['photos/A/foto-1', 'photos/A/foto-2'],
    devices: ['A1', 'B', 'C'],
  });
  return admin;
}

describe('memory AccountAdmin', () => {
  it('deletes documents, files and the account', async () => {
    const admin = seeded();
    await admin.deleteAccount('A');
    expect(admin.docsOf('A')).toEqual([]);
    expect(admin.filesOf('A')).toEqual([]);
    expect(admin.hasUser('A')).toBe(false);
  });

  it('after a failure in Storage, a second call finishes without error', async () => {
    const admin = seeded();
    admin.failNext('storage');
    await expect(admin.deleteAccount('A')).rejects.toBeInstanceOf(AccountAdminError);
    expect(admin.docsOf('A')).toEqual([]);
    expect(admin.filesOf('A')).toHaveLength(2);
    await admin.deleteAccount('A');
    expect(admin.filesOf('A')).toEqual([]);
    expect(admin.hasUser('A')).toBe(false);
  });

  it('closes only the target, with the date', async () => {
    const admin = seeded();
    expect(await admin.closeDevices('A', 'A1', 'B')).toEqual(['B']);
    expect(admin.deviceOf('A', 'B')).toEqual({ closedAt: NOW.toISOString() });
    expect(admin.deviceOf('A', 'C')).toEqual({});
  });

  it('without a target, closes the others but never the caller, and skips the already closed', async () => {
    const admin = seeded();
    await admin.closeDevices('A', 'A1', 'B');
    expect(await admin.closeDevices('A', 'A1')).toEqual(['C']);
    expect(admin.deviceOf('A', 'A1')).toEqual({});
  });
});
