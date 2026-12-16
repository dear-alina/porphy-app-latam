import { clockLabelOf } from '@/shared/domain/clock-time';
import { UV_LEVEL_LABEL, uvLevel, type LightReading, type UvLevel } from '@/shared/domain/light';

export type HourLevel = UvLevel | 'none';

export const UV_LEVELS: readonly UvLevel[] = ['low', 'moderate', 'high'];

// «Índice UV 7 · alto», the home card's fact.
export function lightFact(reading: LightReading): string {
  return `Índice UV ${reading.uvMax} · ${UV_LEVEL_LABEL[reading.level].toLowerCase()}`;
}

// «12 a. m.», «10 a. m.», «12 del mediodía», «4 p. m.»: the light's hours, without minutes. 24 is midnight.
export function hourText(hour: number): string {
  const h = hour % 24;
  if (h === 0) return '12 a. m.';
  if (h === 12) return '12 del mediodía';
  return h < 12 ? `${h} a. m.` : `${h - 12} p. m.`;
}

// The strip's scale, in the short form.
export const SCALE_LABELS = ['12 a. m.', '6 a. m.', '12 m.', '6 p. m.', '12 a. m.'] as const;

// «a las 3 p. m.», «a la 1 p. m.», «al mediodía».
function atHour(hour: number): string {
  if (hour % 24 === 12) return 'al mediodía';
  return `${hour % 12 === 1 ? 'a la' : 'a las'} ${hourText(hour)}`;
}

// The hour of the day's maximum: the first one, if several tie.
export function peakHour(hourly: readonly number[]): number {
  return hourly.reduce((best, value, hour) => (value > hourly[best] ? hour : best), 0);
}

// The hours without sun are not a level.
export function hourLevels(hourly: readonly number[]): HourLevel[] {
  return hourly.map((value) => (value < 0.05 ? 'none' : uvLevel(value)));
}

// The stretches of the day at a level, as [from, to) hours. Night counts as low.
export function levelRanges(hourly: readonly number[], level: UvLevel): [number, number][] {
  const out: [number, number][] = [];
  let start: number | null = null;
  for (let hour = 0; hour <= hourly.length; hour++) {
    const inLevel = hour < hourly.length && uvLevel(hourly[hour]) === level;
    if (inLevel && start === null) start = hour;
    if (!inLevel && start !== null) {
      out.push([start, hour]);
      start = null;
    }
  }
  return out;
}

// «Niveles de hoy» counts the levels from 6 a. m. to 7 p. m.; the rest is «De noche».
export const DAY_FROM = 6;
export const DAY_TO = 19;

export function dayRanges(hourly: readonly number[], level: UvLevel): [number, number][] {
  return levelRanges(hourly, level)
    .map(([from, to]): [number, number] => [Math.max(from, DAY_FROM), Math.min(to, DAY_TO)])
    .filter(([from, to]) => from < to);
}

// «de 10 a. m. a 3 p. m.»; «de 9 a 10 a. m.» when both ends are in the same half of the day.
function spanText(from: number, to: number): string {
  const sameHalf = from % 12 !== 0 && to % 12 !== 0 && from < 12 === to < 12;
  return `de ${sameHalf ? String(from % 12) : hourText(from)} a ${hourText(to)}`;
}

// «de 9 a 10 a. m. y de 3 a 5 p. m.», or «Hoy no llega a este nivel».
export function rangesText(ranges: readonly [number, number][]): string {
  if (ranges.length === 0) return 'Hoy no llega a este nivel';
  return ranges.map(([from, to]) => spanText(from, to)).join(' y ');
}

// Shown under «Por hora» to every type that sees the index.
export const SUN_NOTE = 'Con índice bajo tu piel también puede reaccionar a la luz.';

// The line under the card: «Alto de 10 a. m. a 3 p. m. · pico al mediodía».
export function heroLine(reading: LightReading): string {
  const top = uvLevel(reading.uvMax);
  const peak = peakHour(reading.hourly);
  const stretch = dayRanges(reading.hourly, top);
  const label = UV_LEVEL_LABEL[top];
  return stretch.length === 0 ? `${label} · pico ${atHour(peak)}` : `${label} ${rangesText(stretch)} · pico ${atHour(peak)}`;
}

const SCALE: Record<UvLevel, string> = {
  high: 'Índice UV Alto (6 o más):',
  moderate: 'Índice UV Moderado (3 a 5):',
  low: 'Índice UV Bajo (0 a 2):',
};

export type LevelRow = { level: UvLevel | 'night'; title: string; hours: string; now: boolean };

// The rows of «Niveles de hoy»: each level with its exact hours today, then the night. `nowLevel` marks
// the current hour's level, or the night.
export function levelRows(reading: LightReading, nowLevel: UvLevel | 'night'): LevelRow[] {
  const rows: LevelRow[] = (['high', 'moderate', 'low'] as const).map((level) => ({
    level,
    title: SCALE[level],
    hours: rangesText(dayRanges(reading.hourly, level)),
    now: nowLevel === level,
  }));
  rows.push({ level: 'night', title: 'De noche (0):', hours: spanText(DAY_TO, DAY_FROM), now: nowLevel === 'night' });
  return rows;
}

export type HourDetail = {
  label: string; // «12 del mediodía · ahora»
  level: UvLevel | 'night';
  levelText: string; // «Alto» or «De noche»
  uv: number;
  // «Nubes 35 % · sin nubes sería 8», «De noche el índice UV es 0.»; null for a reading saved before the
  // hourly detail existed, by day.
  cloudLine: string | null;
};

// The detail of one hour. Never says an hour is safe.
export function hourDetail(reading: LightReading, hour: number, nowHour: number): HourDetail {
  const value = reading.hourly[hour] ?? 0;
  const uv = Math.round(value);
  const night = reading.hourlyIsDay ? !reading.hourlyIsDay[hour] : value < 0.05;
  const level = night ? 'night' : uvLevel(value);
  const clear = reading.hourlyClearSky?.[hour];
  const clouds = reading.hourlyCloudCover?.[hour];
  let cloudLine: string | null = null;
  if (night) cloudLine = 'De noche el índice UV es 0.';
  else if (clear !== undefined && clouds !== undefined) {
    const withoutClouds = Math.round(clear);
    cloudLine = `Nubes ${Math.round(clouds)} % · ${withoutClouds > uv ? `sin nubes sería ${withoutClouds}` : 'casi no cambian el índice'}`;
  }
  return {
    label: `${hourText(hour)}${hour === nowHour ? ' · ahora' : ''}`,
    level,
    levelText: level === 'night' ? 'De noche' : UV_LEVEL_LABEL[level],
    uv,
    cloudLine,
  };
}

// The hour under a finger on the strip, from 0 to 23.
export function hourAt(x: number, width: number): number {
  if (width <= 0) return 0;
  return Math.min(23, Math.max(0, Math.floor((x / width) * 24)));
}

export const REFRESH_WAIT_MS = 15 * 60 * 1000;

// Minutes until «Actualizar» works again; 0 when it already does.
export function refreshWaitMinutes(fetchedAt: string, now: number): number {
  const left = Date.parse(fetchedAt) + REFRESH_WAIT_MS - now;
  return left > 0 ? Math.ceil(left / 60000) : 0;
}

// What a tap on «Actualizar» says before its time.
export function waitText(minutes: number): string {
  return `Podrás actualizar en ${minutes} min`;
}

function localDate(at: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${at.getFullYear()}-${pad(at.getMonth() + 1)}-${pad(at.getDate())}`;
}

// A reading of another day is never today's.
export function isTodays(reading: LightReading, now: Date): boolean {
  return reading.date === localDate(now);
}

const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

// «Actualizado hoy, 9:12 a. m.», «Actualizado ayer, 9:12 a. m.» or «Actualizado el 2 de diciembre, 9:12 a. m.».
export function updatedText(fetchedAt: string, now: Date): string {
  const at = new Date(fetchedAt);
  const time = clockLabelOf(at);
  const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
  const day =
    localDate(at) === localDate(now)
      ? 'hoy'
      : localDate(at) === localDate(yesterday)
        ? 'ayer'
        : `el ${at.getDate()} de ${MONTHS[at.getMonth()]}`;
  return `Actualizado ${day}, ${time}`;
}

// «Actualizado hace un momento», «Actualizado hace 18 min», and past the hour, «Actualizado hoy, 9:12».
export function agoText(fetchedAt: string, now: Date): string {
  const minutes = Math.floor((now.getTime() - Date.parse(fetchedAt)) / 60000);
  if (minutes < 1) return 'Actualizado hace un momento';
  if (minutes < 60) return `Actualizado hace ${minutes} min`;
  return updatedText(fetchedAt, now);
}

// The foot: «Fuente: Open-Meteo · actualizado hace 18 min».
export function footText(fetchedAt: string, now: Date): string {
  const ago = agoText(fetchedAt, now);
  return `Fuente: Open-Meteo · ${ago.charAt(0).toLowerCase()}${ago.slice(1)}`;
}

// Where the «now» mark goes on the 24-hour strip, from 0 to 1.
export function dayFraction(now: Date): number {
  return (now.getHours() + now.getMinutes() / 60) / 24;
}

// «cerca de Lima», or «tu zona» when the city is unknown.
export function placeText(place: string | null): string {
  return place ? `cerca de ${place}` : 'tu zona';
}
