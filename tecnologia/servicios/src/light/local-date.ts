import type { Cell } from './cell';

/**
 * The approximate local date of a cell, from its solar time (one hour per 15° of longitude). Used for the cache key
 * before asking the provider; the date in the response is the provider's, with its time zone.
 */
export function localDate(cell: Cell, at: Date): string {
  const offsetHours = Math.round(cell.lon / 15);
  const local = new Date(at.getTime() + offsetHours * 3_600_000);
  return local.toISOString().slice(0, 10);
}
