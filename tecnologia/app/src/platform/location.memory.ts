import type { ApproximateCell, Location, PermissionOutcome } from './location';

export type MemoryLocationMode = 'ok' | 'denied' | 'off';

export type MemoryLocation = Location & {
  setMode(mode: MemoryLocationMode): void;
  // How many times anything asked for the location or the permission (AIP must never ask).
  readonly calls: number;
};

// Test double: a cell in Lima (the rounded center, never a real person's position).
export const LIMA_CELL = { lat: -12.1, lon: -77 } as const;

export function createMemoryLocation(
  opts: { mode?: MemoryLocationMode; place?: string | null; grantOnRequest?: boolean } = {},
): MemoryLocation {
  let mode = opts.mode ?? 'ok';
  const place = opts.place === undefined ? 'Lima' : opts.place;
  const grantOnRequest = opts.grantOnRequest ?? true;
  let calls = 0;
  return {
    get calls() {
      return calls;
    },
    setMode: (next) => (mode = next),
    async approximateCell(): Promise<ApproximateCell> {
      calls += 1;
      if (mode === 'ok') return { status: 'ok', ...LIMA_CELL, place };
      return { status: mode };
    },
    async requestPermission(): Promise<PermissionOutcome> {
      calls += 1;
      if (mode === 'denied' && grantOnRequest) mode = 'ok';
      return mode === 'denied' ? 'denied' : 'granted';
    },
  };
}
