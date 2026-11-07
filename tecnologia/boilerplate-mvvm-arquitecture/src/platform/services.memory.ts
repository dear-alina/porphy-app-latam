import type { PorphyriaType } from '@/shared/domain/profile';
import { systemClock, type Clock } from './clock';
import { createMemoryContentSource } from './content-source.memory';
import type { KeyValue } from './key-value';
import { createMemoryKeyValue } from './key-value.memory';
import { createMemoryLocalDb, type MemoryLocalDb } from './local-db.memory';
import { createSyntheticSession } from './session';
import type { Services } from './use-services';

export type MemoryServices = Services & { localDb: MemoryLocalDb };

// In-memory doubles with a synthetic profile: for tests, the web preview and Expo Go.
export function createMemoryServices(opts: { type?: PorphyriaType; localDb?: MemoryLocalDb; keyValue?: KeyValue; clock?: Clock } = {}): MemoryServices {
  const keyValue = opts.keyValue ?? createMemoryKeyValue();
  if (opts.type) keyValue.set('profile.type', opts.type);
  return {
    mode: 'demo',
    localDb: opts.localDb ?? createMemoryLocalDb(),
    keyValue,
    content: createMemoryContentSource(),
    session: createSyntheticSession(),
    clock: opts.clock ?? systemClock,
  };
}
