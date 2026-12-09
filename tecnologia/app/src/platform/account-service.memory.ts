import { AccountServiceError, type AccountService, type AccountServiceFailure } from './account-service';

// Test and demo double. `failNext` makes the next call fail with that reason; otherwise every call works.
// `onClose` lets the services wire it to the devices double, so a closed phone is marked there.
export type MemoryAccountService = AccountService & {
  failNext(reason: AccountServiceFailure): void;
  readonly deleted: number;
  readonly closedTargets: (string | undefined)[];
};

export function createMemoryAccountService(
  opts: { onDelete?: () => void; onClose?: (target?: string) => string[] } = {},
): MemoryAccountService {
  let failure: AccountServiceFailure | null = null;
  let deleted = 0;
  const closedTargets: (string | undefined)[] = [];
  const check = () => {
    const reason = failure;
    failure = null;
    if (reason) throw new AccountServiceError(reason);
  };
  return {
    async deleteAccount() {
      check();
      deleted += 1;
      opts.onDelete?.();
    },
    async closeDevices(target) {
      check();
      closedTargets.push(target);
      return opts.onClose?.(target) ?? (target ? [target] : []);
    },
    failNext: (reason) => (failure = reason),
    get deleted() {
      return deleted;
    },
    closedTargets,
  };
}
