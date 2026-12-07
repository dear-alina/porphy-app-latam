import type { Cell, LightReading } from '@/shared/domain/light';
import type { LightSource } from './light-source';

export const LIGHT_TIMEOUT_MS = 8000;

export class LightUnavailableError extends Error {}

// GET ${servicesUrl}/v1/luz with the session's Identity Platform token. A 401 is a failure of the light,
// not of the session: the screen offers to try again and the person stays signed in.
export function createHttpLightSource(opts: {
  servicesUrl: string;
  idToken: () => Promise<string>;
  fetch?: typeof fetch;
  timeoutMs?: number;
}): LightSource {
  const doFetch = opts.fetch ?? fetch;
  const timeoutMs = opts.timeoutMs ?? LIGHT_TIMEOUT_MS;
  const base = opts.servicesUrl.replace(/\/+$/, '');
  return {
    async today(cell: Cell): Promise<LightReading> {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      try {
        const token = await opts.idToken();
        const url = `${base}/v1/luz?lat=${cell.lat.toFixed(1)}&lon=${cell.lon.toFixed(1)}`;
        const response = await doFetch(url, { headers: { Authorization: `Bearer ${token}` }, signal: controller.signal });
        if (!response.ok) throw new LightUnavailableError(`GET /v1/luz answered ${response.status}`);
        return (await response.json()) as LightReading;
      } catch (error) {
        if (error instanceof LightUnavailableError) throw error;
        throw new LightUnavailableError(controller.signal.aborted ? 'GET /v1/luz timed out' : String(error));
      } finally {
        clearTimeout(timer);
      }
    },
  };
}
