import { uvLevel, type Cell, type LightReading } from '@/shared/domain/light';
import type { Clock } from './clock';
import type { LightSource } from './light-source';

// `high`: a summer day in Lima, maximum 7, high from 10:00 to 15:00. `low`: maximum 2. `fails`: no network.
export type MemoryLightMode = 'high' | 'low' | 'fails';

const HIGH = [0, 0, 0, 0, 0, 0, 0, 0.4, 1.8, 4.6, 6.2, 6.8, 7.1, 6.9, 6.1, 4.5, 3.4, 1.7, 0.5, 0, 0, 0, 0, 0];
const LOW = [0, 0, 0, 0, 0, 0, 0, 0.1, 0.4, 0.9, 1.4, 1.8, 2.1, 1.9, 1.5, 1.1, 0.6, 0.2, 0, 0, 0, 0, 0, 0];
// The high day's detail: 8.3 with a clear sky and 35 % clouds at noon; daylight from 6:00 to 18:00.
const HIGH_CLEAR = [0, 0, 0, 0, 0, 0, 0, 0.5, 2.2, 5.3, 7, 7.9, 8.3, 8, 7, 5.2, 3.8, 1.9, 0.6, 0, 0, 0, 0, 0];
const LOW_CLEAR = [0, 0, 0, 0, 0, 0, 0, 0.1, 0.5, 1, 1.5, 1.9, 2.2, 2, 1.6, 1.2, 0.7, 0.2, 0, 0, 0, 0, 0, 0];
const CLOUDS = [90, 90, 92, 95, 95, 93, 90, 85, 78, 65, 50, 40, 35, 35, 38, 45, 55, 62, 70, 78, 82, 85, 88, 90];
const TEMPERATURE = [19, 19, 18.6, 18.4, 18.2, 18.1, 18.4, 19.2, 20.5, 22, 23.4, 24.6, 25.4, 25.8, 25.7, 25.2, 24.3, 23.1, 21.9, 21, 20.4, 20, 19.7, 19.4];
const IS_DAY = CLOUDS.map((_, h) => h >= 6 && h <= 18);

function localDate(ms: number): string {
  const d = new Date(ms);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export type MemoryLightSource = LightSource & { setMode(mode: MemoryLightMode): void; readonly calls: number };

// Test double with fixed synthetic readings, dated today by the clock. `withoutDetail`: a reading as the
// service gave it before the hourly detail.
export function createMemoryLightSource(opts: { mode?: MemoryLightMode; clock?: Clock; withoutDetail?: boolean } = {}): MemoryLightSource {
  let mode = opts.mode ?? 'high';
  let calls = 0;
  const now = () => opts.clock?.now() ?? Date.now();
  return {
    get calls() {
      return calls;
    },
    setMode: (next) => (mode = next),
    async today(cell: Cell): Promise<LightReading> {
      calls += 1;
      if (mode === 'fails') throw new Error('Synthetic light source without network');
      const hourly = mode === 'high' ? HIGH : LOW;
      const uvMax = Math.round(Math.max(...hourly));
      const at = now();
      const detail = opts.withoutDetail
        ? {}
        : { hourlyClearSky: mode === 'high' ? HIGH_CLEAR : LOW_CLEAR, hourlyCloudCover: CLOUDS, hourlyTemperature: TEMPERATURE, hourlyIsDay: IS_DAY };
      return {
        cell,
        date: localDate(at),
        timezone: 'America/Lima',
        uvMax,
        level: uvLevel(uvMax),
        hourly,
        ...detail,
        peak: mode === 'high' ? { level: 'high', from: '10:00', to: '15:00' } : { level: 'low', from: '00:00', to: '24:00' },
        source: 'Open-Meteo',
        fetchedAt: new Date(at).toISOString(),
      };
    },
  };
}
