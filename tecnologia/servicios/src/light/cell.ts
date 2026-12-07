/**
 * The light cell: lat and lon rounded to 0.1° (about 10 km). The service rounds before any other use, so neither
 * the cache nor the provider ever sees the position that arrived.
 */
export type Cell = { lat: number; lon: number };

export class InvalidCellError extends Error {}

function parseCoordinate(raw: unknown, name: 'lat' | 'lon', limit: number): number {
  if (typeof raw !== 'string' || raw.trim() === '') {
    throw new InvalidCellError(`Falta «${name}».`);
  }
  const value = Number(raw);
  if (!Number.isFinite(value) || value < -limit || value > limit) {
    throw new InvalidCellError(`«${name}» tiene que ser un número entre -${limit} y ${limit}.`);
  }
  return value;
}

/** Rounds to 0.1° without leaving -0 or floating-point leftovers (-12.100000000000001). */
export function roundToCell(lat: number, lon: number): Cell {
  const round = (value: number) => Math.round(value * 10) / 10 + 0;
  return { lat: round(lat), lon: round(lon) };
}

/** Validates `lat` and `lon` as they arrive in the query string and returns the cell. */
export function parseCell(lat: unknown, lon: unknown): Cell {
  return roundToCell(parseCoordinate(lat, 'lat', 90), parseCoordinate(lon, 'lon', 180));
}

export function cellKey(cell: Cell): string {
  return `${cell.lat.toFixed(1)},${cell.lon.toFixed(1)}`;
}
