import { uvLevel, type Cell, type LightReading } from '@/shared/domain/light';
import type { Clock } from './clock';
import type { LightSource } from './light-source';

// `high`: a summer day in Lima, maximum 7, high from 10:00 to 15:00. `low`: maximum 2. `fails`: no network.
export type MemoryLightMode = 'high' | 'low' | 'fails';

const HIGH = [0, 0, 0, 0, 0, 0, 0, 0.4, 1.8, 4.6, 6.2, 6.8, 7.1, 6.9, 6.1, 4.5, 3.4, 1.7, 0.5, 0, 0, 0, 0, 0];
const LOW = [0, 0, 0, 0, 0, 0, 0, 0.1, 0.4, 0.9, 1.4, 1.8, 2.1, 1.9, 1.5, 1.1, 0.6, 0.2, 0, 0, 0, 0, 0, 0];

function localDate(ms: number): string {
  const d = new Date(ms);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export type MemoryLightSource = LightSource & { setMode(mode: MemoryLightMode): void; readonly calls: number };

// Test double with fixed synthetic readings, dated today by the clock.
export function createMemoryLightSource(opts: { mode?: MemoryLightMode; clock?: Clock } = {}): MemoryLightSource {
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
      return {
        cell,
        date: localDate(at),
        timezone: 'America/Lima',
        uvMax,
        level: uvLevel(uvMax),
        hourly,
        peak: mode === 'high' ? { level: 'high', from: '10:00', to: '15:00' } : { level: 'low', from: '00:00', to: '24:00' },
        source: 'Open-Meteo',
        fetchedAt: new Date(at).toISOString(),
      };
    },
  };
}
