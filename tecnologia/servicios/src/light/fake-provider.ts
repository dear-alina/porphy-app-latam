import type { Cell } from './cell';
import { localDate } from './local-date';
import { buildReading, type LightProvider } from './provider';

/** A typical high summer day in Lima: maximum 9, high from 10:00 to 15:00. */
export const FAKE_HOURLY = [
  0, 0, 0, 0, 0, 0, 0, 0.4, 1.8, 5, 7.3, 8.4, 8.5, 8.2, 6.1, 4.5, 3.4, 1.7, 0.5, 0, 0, 0, 0, 0,
];

/** The same day with a clear sky, its clouds, temperature and daylight from 6:00 to 18:00. */
export const FAKE_DETAIL = {
  clearSky: [0, 0, 0, 0, 0, 0, 0, 0.5, 2.2, 5.6, 8.1, 9.3, 9.6, 9.2, 7, 5.2, 3.8, 1.9, 0.6, 0, 0, 0, 0, 0],
  cloudCover: [90, 90, 92, 95, 95, 93, 90, 85, 78, 65, 50, 40, 35, 35, 38, 45, 55, 62, 70, 78, 82, 85, 88, 90],
  temperature: [19, 19, 18.6, 18.4, 18.2, 18.1, 18.4, 19.2, 20.5, 22, 23.4, 24.6, 25.4, 25.8, 25.7, 25.2, 24.3, 23.1, 21.9, 21, 20.4, 20, 19.7, 19.4],
  isDay: FAKE_HOURLY.map((_, h) => h >= 6 && h <= 18),
};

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
        detail: FAKE_DETAIL,
        source: 'Open-Meteo',
        fetchedAt: at,
      });
    },
  };
  return provider;
}
