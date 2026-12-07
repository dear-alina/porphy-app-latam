import type { Cell } from './cell';
import { buildReading, ProviderError, type LightProvider, type LightReading } from './provider';

const ENDPOINT = 'https://api.open-meteo.com/v1/forecast';
export const PROVIDER_TIMEOUT_MS = 5000;

type Fetch = typeof fetch;

type OpenMeteoResponse = {
  timezone?: string;
  hourly?: { time?: string[]; uv_index?: (number | null)[] };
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
      url.searchParams.set('hourly', 'uv_index');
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

      const hourly = body.hourly?.uv_index;
      const date = body.daily?.time?.[0];
      if (!body.timezone || !date || !hourly || hourly.length < 24) {
        throw new ProviderError('Open-Meteo devolvió una respuesta incompleta.');
      }
      const uvMax = body.daily?.uv_index_max?.[0];
      return buildReading({
        cell,
        date,
        timezone: body.timezone,
        hourly: hourly.slice(0, 24).map((value) => value ?? 0),
        uvMax: uvMax ?? undefined,
        source: 'Open-Meteo',
        fetchedAt: now(),
      });
    },
  };
}
