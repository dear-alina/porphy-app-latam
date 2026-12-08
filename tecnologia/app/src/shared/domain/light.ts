import type { PorphyriaType } from './profile';

// Today's light (RF-24, HU06). The shape is the response of GET /v1/luz (tecnologia/servicios/openapi.yaml).
export type UvLevel = 'low' | 'moderate' | 'high';

export type Cell = { readonly lat: number; readonly lon: number };

export type LightReading = {
  readonly cell: Cell;
  readonly date: string; // the zone's local date, YYYY-MM-DD
  readonly timezone: string; // IANA, e.g. America/Lima
  readonly uvMax: number;
  readonly level: UvLevel;
  readonly hourly: readonly number[]; // 24 local hours, 00:00 to 23:00
  // The hourly detail, parallel to `hourly`. Optional: a reading saved before it existed still shows,
  // without the detail.
  readonly hourlyClearSky?: readonly number[]; // the index with a clear sky
  readonly hourlyCloudCover?: readonly number[]; // %
  readonly hourlyTemperature?: readonly number[]; // °C
  readonly hourlyIsDay?: readonly boolean[];
  readonly peak: { readonly level: UvLevel; readonly from: string; readonly to: string };
  readonly source: string;
  readonly fetchedAt: string; // ISO 8601, UTC
};

// The types light affects: the cutaneous ones, the cutaneous family without a diagnosis, and VP and HCP,
// which can also have skin symptoms. AIP, ADP and the hepatic family never ask for location or light.
export const LIGHT_TYPES: readonly PorphyriaType[] = ['CEP', 'PCT', 'HEP', 'EPP', 'XLP', 'VP', 'HCP', 'cutaneous-general'];

// EPP and XLP react to visible light, which no forecast measures: they get no index and no level.
export const VISIBLE_LIGHT_TYPES: readonly PorphyriaType[] = ['EPP', 'XLP'];

export function isLightType(type: PorphyriaType): boolean {
  return LIGHT_TYPES.includes(type);
}

export function showsUvIndex(type: PorphyriaType): boolean {
  return isLightType(type) && !VISIBLE_LIGHT_TYPES.includes(type);
}

// The cell the phone sends: 0.1°, about 10 km. Never the exact position (ADR-005), and no -0.
export function roundToCell(lat: number, lon: number): Cell {
  const round = (value: number) => Math.round(value * 10) / 10 + 0;
  return { lat: round(lat), lon: round(lon) };
}

// Scale: low 0–2, moderate 3–5, high 6 or more.
export function uvLevel(index: number): UvLevel {
  const rounded = Math.round(index);
  if (rounded >= 6) return 'high';
  if (rounded >= 3) return 'moderate';
  return 'low';
}

export const UV_LEVEL_LABEL: Record<UvLevel, string> = { low: 'Bajo', moderate: 'Moderado', high: 'Alto' };
