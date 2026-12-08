import type { Cell } from './cell';
import { buildReading, ProviderError, type LightProvider, type LightReading } from './provider';

export const HOURLY_FIELDS = 'uv_index,uv_index_clear_sky,cloud_cover,temperature_2m,is_day';

// The first 24 hours of a list, with a missing value as 0. Null only if the list is too short.
function day(values: (number | null)[] | undefined): number[] | null {
  if (!values || values.length < 24) return null;
  return values.slice(0, 24).map((value) => value ?? 0);
}

const ENDPOINT = 'https://api.open-meteo.com/v1/forecast';
export const PROVIDER_TIMEOUT_MS = 5000;

type Fetch = typeof fetch;

type OpenMeteoResponse = {
  timezone?: string;
  hourly?: {
    time?: string[];
    uv_index?: (number | null)[];
    uv_index_clear_sky?: (number | null)[];
    cloud_cover?: (number | null)[];
    temperature_2m?: (number | null)[];
    is_day?: (number | null)[];
  };
  daily?: { time?: string[]; uv_index_max?: (number | null)[] };
};

/** Open-Meteo: free for non-commercial use, no key. It only ever receives the cell, never the phone. */
export function createOpenMeteoProvider(
  options: { fetch?: Fetch; now?: () => Date; timeoutMs?: number } = {},
): LightProvider {
  const doFetch = options.fetch ?? fetch;
  const now = options.now ?? (() => new Date());
  const timeoutMs = options.timeoutMs ?? PROVIDER_TIMEOUT_MS;

  return {
    async today(cell: Cell): Promise<LightReading> {
      const url = new URL(ENDPOINT);
      url.searchParams.set('latitude', cell.lat.toFixed(1));
      url.searchParams.set('longitude', cell.lon.toFixed(1));
      url.searchParams.set('hourly', HOURLY_FIELDS);
      url.searchParams.set('daily', 'uv_index_max');
      url.searchParams.set('timezone', 'auto');
      url.searchParams.set('forecast_days', '1');

      let body: OpenMeteoResponse;
      try {
        const response = await doFetch(url, { signal: AbortSignal.timeout(timeoutMs) });
        if (!response.ok) throw new ProviderError(`Open-Meteo respondió ${response.status}.`);
        body = (await response.json()) as OpenMeteoResponse;
      } catch (error) {
        if (error instanceof ProviderError) throw error;
        throw new ProviderError(`Open-Meteo no respondió: ${(error as Error).message}`);
      }

      const hourly = day(body.hourly?.uv_index);
      const clearSky = day(body.hourly?.uv_index_clear_sky);
      const cloudCover = day(body.hourly?.cloud_cover);
      const temperature = day(body.hourly?.temperature_2m);
      const isDay = day(body.hourly?.is_day);
      const date = body.daily?.time?.[0];
      if (!body.timezone || !date || !hourly || !clearSky || !cloudCover || !temperature || !isDay) {
        throw new ProviderError('Open-Meteo devolvió una respuesta incompleta.');
      }
      const uvMax = body.daily?.uv_index_max?.[0];
      return buildReading({
        cell,
        date,
        timezone: body.timezone,
        hourly,
        detail: { clearSky, cloudCover, temperature, isDay: isDay.map((value) => value === 1) },
        uvMax: uvMax ?? undefined,
        source: 'Open-Meteo',
        fetchedAt: now(),
      });
    },
  };
}
