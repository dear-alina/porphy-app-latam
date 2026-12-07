import type { Cell } from './cell';
import { localDate } from './local-date';
import { buildReading, type LightProvider } from './provider';

/** A typical high summer day in Lima: maximum 9, high from 10:00 to 15:00. */
export const FAKE_HOURLY = [
  0, 0, 0, 0, 0, 0, 0, 0.4, 1.8, 5, 7.3, 8.4, 8.5, 8.2, 6.1, 4.5, 3.4, 1.7, 0.5, 0, 0, 0, 0, 0,
];

/**
 * The provider double: fixed data and never the network. For the tests and the load test
 * (`LIGHT_PROVIDER=fake`). `calls` counts the queries, to check the cache.
 */
export function createFakeProvider(options: { now?: () => Date; fails?: boolean } = {}) {
  const now = options.now ?? (() => new Date());
  const provider: LightProvider & { calls: number } = {
    calls: 0,
    async today(cell: Cell) {
      provider.calls += 1;
      if (options.fails) throw new Error('Proveedor doble en modo falla.');
      const at = now();
      return buildReading({
        cell,
        date: localDate(cell, at),
        timezone: 'America/Lima',
        hourly: FAKE_HOURLY,
        source: 'Open-Meteo',
        fetchedAt: at,
      });
    },
  };
  return provider;
}
