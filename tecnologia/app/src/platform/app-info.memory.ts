import type { AppInfo } from './app-info';

export type MemoryAppInfo = AppInfo & { setOnline(online: boolean): void; setVersion(version: string): void };

export function createMemoryAppInfo(opts: { version?: string; online?: boolean } = {}): MemoryAppInfo {
  let version = opts.version ?? '0.1.0';
  let online = opts.online ?? true;
  return {
    setOnline: (next) => (online = next),
    setVersion: (next) => (version = next),
    version: () => version,
    isOnline: async () => online,
  };
}
