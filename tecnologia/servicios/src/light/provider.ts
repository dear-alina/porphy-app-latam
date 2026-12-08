import type { Cell } from './cell';

export type UvLevel = 'low' | 'moderate' | 'high';

/** Today's light for a cell, as `GET /v1/luz` returns it. */
export type LightReading = {
  cell: Cell;
  /** Local date of the zone, YYYY-MM-DD. */
  date: string;
  /** IANA time zone of the zone, e.g. America/Lima. */
  timezone: string;
  /** The day's maximum UV index, rounded to an integer. */
  uvMax: number;
  level: UvLevel;
  /** Index for each local hour, 00:00 to 23:00, with one decimal. */
  hourly: number[];
  /** For each hour, the index with a clear sky, with one decimal. */
  hourlyClearSky: number[];
  /** For each hour, the cloud cover in %. */
  hourlyCloudCover: number[];
  /** For each hour, the temperature at 2 m in °C, with one decimal. */
  hourlyTemperature: number[];
  /** For each hour, whether it is day. */
  hourlyIsDay: boolean[];
  /** Stretch of the day's highest level, in local hours ("10:00" to "15:00"). */
  peak: { level: UvLevel; from: string; to: string };
  source: string;
  /** When it was fetched from the provider, ISO 8601 in UTC. */
  fetchedAt: string;
};

/** The light provider, swappable by configuration (ADR-005). */
export interface LightProvider {
  today(cell: Cell): Promise<LightReading>;
}

/** The provider failed, took too long or returned something unreadable. */
export class ProviderError extends Error {}

/** UV index scale: low 0–2, moderate 3–5, high 6 or more. */
export function uvLevel(index: number): UvLevel {
  const rounded = Math.round(index);
  if (rounded >= 6) return 'high';
  if (rounded >= 3) return 'moderate';
  return 'low';
}

const RANK: Record<UvLevel, number> = { low: 0, moderate: 1, high: 2 };

function hour(h: number): string {
  return `${String(h).padStart(2, '0')}:00`;
}

/** From the first to the last hour at the day's highest level; `to` is the end of that last hour. */
export function peakOf(hourly: number[]): LightReading['peak'] {
  const levels = hourly.map(uvLevel);
  const top = levels.reduce<UvLevel>((max, level) => (RANK[level] > RANK[max] ? level : max), 'low');
  const first = levels.indexOf(top);
  const last = levels.lastIndexOf(top);
  return { level: top, from: hour(first), to: hour(last + 1) };
}

/** The hourly detail besides the index: four lists of 24 values, parallel to `hourly`. */
export type HourlyDetail = {
  clearSky: number[];
  cloudCover: number[];
  temperature: number[];
  isDay: boolean[];
};

const oneDecimal = (value: number) => Math.round(value * 10) / 10;

/** Builds the reading from the 24 hours, so every provider computes it the same way. */
export function buildReading(input: {
  cell: Cell;
  date: string;
  timezone: string;
  hourly: number[];
  detail: HourlyDetail;
  uvMax?: number;
  source: string;
  fetchedAt: Date;
}): LightReading {
  const hourly = input.hourly.map(oneDecimal);
  const uvMax = Math.round(input.uvMax ?? Math.max(...hourly));
  return {
    cell: input.cell,
    date: input.date,
    timezone: input.timezone,
    uvMax,
    level: uvLevel(uvMax),
    hourly,
    hourlyClearSky: input.detail.clearSky.map(oneDecimal),
    hourlyCloudCover: input.detail.cloudCover.map(Math.round),
    hourlyTemperature: input.detail.temperature.map(oneDecimal),
    hourlyIsDay: input.detail.isDay,
    peak: peakOf(hourly),
    source: input.source,
    fetchedAt: input.fetchedAt.toISOString(),
  };
}
