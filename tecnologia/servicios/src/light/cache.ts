import { cellKey, type Cell } from './cell';
import { localDate } from './local-date';
import type { LightProvider, LightReading } from './provider';

// 15 min, the same wait as the app's «Actualizar» button.
export const CACHE_TTL_MS = 15 * 60 * 1000;

type Entry = { expiresAt: number; reading: Promise<LightReading> };

/**
 * In-memory cache by `cell|date`, with a 15 min TTL. It keeps the in-flight promise, so requests that arrive at the
 * same time share a single provider query. A failed query is forgotten at once and the next request tries again.
 */
export function createCachedProvider(
  provider: LightProvider,
  options: { now?: () => Date; ttlMs?: number } = {},
): LightProvider & { size(): number } {
  const now = options.now ?? (() => new Date());
  const ttlMs = options.ttlMs ?? CACHE_TTL_MS;
  const entries = new Map<string, Entry>();

  function sweep(at: number) {
    for (const [key, entry] of entries) if (entry.expiresAt <= at) entries.delete(key);
  }

  return {
    size: () => entries.size,
    today(cell: Cell) {
      const at = now();
      const key = `${cellKey(cell)}|${localDate(cell, at)}`;
      const hit = entries.get(key);
      if (hit && hit.expiresAt > at.getTime()) return hit.reading;

      sweep(at.getTime());
      const reading = provider.today(cell);
      entries.set(key, { expiresAt: at.getTime() + ttlMs, reading });
      reading.catch(() => {
        if (entries.get(key)?.reading === reading) entries.delete(key);
      });
      return reading;
    },
  };
}
