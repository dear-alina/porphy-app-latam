import { SYNC_ENABLED_KEY } from './cloud-sync';
import { createMemoryCloudSync } from './cloud-sync.memory';
import { createMemoryKeyValue } from './key-value.memory';
import { createMemoryLocalDb } from './local-db.memory';
import { createMemoryServices } from './services.memory';

describe('CloudSync', () => {
  it('starts off and remembers the choice (EQ-02)', async () => {
    const kv = createMemoryKeyValue();
    const sync = createMemoryCloudSync(createMemoryLocalDb(), kv);
    expect(sync.isEnabled()).toBe(false);

    await sync.enable();
    expect(kv.get(SYNC_ENABLED_KEY)).toBe(true);
    expect(createMemoryCloudSync(createMemoryLocalDb(), kv).isEnabled()).toBe(true);
  });

  it('uploads nothing without authorization, even with network (HU26)', async () => {
    const services = createMemoryServices({ syncEnabled: false });
    services.localDb.set('patients/p/days/2026-12-02', { mood: 3 });
    services.localDb.goOnline();
    expect(services.localDb.uploaded).toBe(0);

    // Enabling the copy uploads what was waiting on the phone.
    await services.cloudSync.enable();
    expect(services.localDb.uploaded).toBe(1);
  });
});
