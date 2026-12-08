import { UV_LEVEL_LABEL, uvLevel, type LightReading, type UvLevel } from '@/shared/domain/light';

export type HourLevel = UvLevel | 'none';

export const UV_LEVELS: readonly UvLevel[] = ['low', 'moderate', 'high'];

// «Índice UV 7 · alto», the home card's fact.
export function lightFact(reading: LightReading): string {
  return `Índice UV ${reading.uvMax} · ${UV_LEVEL_LABEL[reading.level].toLowerCase()}`;
}

// «9:00», «15:00»: hours in 24 h, without a leading zero.
export function hourText(hour: number): string {
  return `${hour}:00`;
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

// «De 9:00 a 10:00 y de 15:00 a 17:00.», «Antes de las 9:00 y desde las 17:00.»
export function rangesText(ranges: readonly [number, number][]): string {
  const text = ranges
    .map(([from, to]) => {
      if (from === 0 && to === 24) return 'todo el día';
      if (from === 0) return `antes de las ${hourText(to)}`;
      if (to === 24) return `desde las ${hourText(from)}`;
      return `de ${hourText(from)} a ${hourText(to)}`;
    })
    .join(' y ');
  return `${text.charAt(0).toUpperCase()}${text.slice(1)}.`;
}

export const LOW_NOTE = 'Un índice UV bajo no es lo mismo que no reaccionar.';

// The line under the big number: «Más alto a las 12:00 · alto de 10:00 a 15:00», or «Bajo todo el día».
export function summaryLine(reading: LightReading): string {
  const top = uvLevel(reading.uvMax);
  if (top === 'low') return 'Bajo todo el día';
  const stretch = levelRanges(reading.hourly, top)[0];
  const at = `Más alto a las ${hourText(peakHour(reading.hourly))}`;
  if (!stretch) return at;
  return `${at} · ${UV_LEVEL_LABEL[top].toLowerCase()} de ${hourText(stretch[0])} a ${hourText(stretch[1])}`;
}

const SCALE: Record<UvLevel, string> = { low: 'Bajo: de 0 a 2', moderate: 'Moderado: de 3 a 5', high: 'Alto: 6 o más' };

// What «Niveles de hoy» says for a level: its scale, its hours today, and for high the maximum.
export function levelInfo(reading: LightReading, level: UvLevel): { title: string; body: string; extra: string | null } {
  const ranges = levelRanges(reading.hourly, level);
  if (ranges.length === 0) return { title: SCALE[level], body: 'Hoy no llegó a este nivel.', extra: null };
  let extra: string | null = null;
  if (level === 'low') extra = LOW_NOTE;
  if (level === 'high') {
    const hour = peakHour(reading.hourly);
    const clear = reading.hourlyClearSky?.[hour];
    extra = `Máximo ${reading.uvMax} a las ${hourText(hour)}${clear === undefined ? '.' : `; con cielo despejado, ${Math.round(clear)}.`}`;
  }
  return { title: SCALE[level], body: rangesText(ranges), extra };
}

export type HourDetail = {
  label: string; // «12:00 · ahora»
  level: UvLevel | 'night';
  levelText: string; // «Alto» or «De noche»
  uv: number;
  // Null when the reading was saved before the hourly detail existed.
  extra: { clearSky: string; clouds: string; temperature: string; note: string } | null;
};

const decimal = (value: number) => value.toFixed(1).replace('.', ',');

// The detail of one hour. Never says an hour is safe.
export function hourDetail(reading: LightReading, hour: number, nowHour: number): HourDetail {
  const value = reading.hourly[hour] ?? 0;
  const uv = Math.round(value);
  const night = reading.hourlyIsDay ? !reading.hourlyIsDay[hour] : value < 0.05;
  const level = night ? 'night' : uvLevel(value);
  const { hourlyClearSky: clear, hourlyCloudCover: clouds, hourlyTemperature: temperature } = reading;
  let extra: HourDetail['extra'] = null;
  if (clear && clouds && temperature) {
    const lost = Math.round(clear[hour]) - uv;
    const note = night ? 'De noche el índice UV es 0.' : lost >= 1 ? `Las nubes lo bajaron ${lost} ${lost === 1 ? 'punto' : 'puntos'}.` : 'Las nubes casi no lo cambian.';
    extra = { clearSky: String(Math.round(clear[hour])), clouds: `${Math.round(clouds[hour])} %`, temperature: `${decimal(temperature[hour])} °C`, note };
  }
  return {
    label: `${hourText(hour)}${hour === nowHour ? ' · ahora' : ''}`,
    level,
    levelText: level === 'night' ? 'De noche' : UV_LEVEL_LABEL[level],
    uv,
    extra,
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

function localDate(at: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${at.getFullYear()}-${pad(at.getMonth() + 1)}-${pad(at.getDate())}`;
}

// A reading of another day is never today's.
export function isTodays(reading: LightReading, now: Date): boolean {
  return reading.date === localDate(now);
}

const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

// «Actualizado hoy, 9:12», «Actualizado ayer, 9:12» or «Actualizado el 2 de diciembre, 9:12», in 24 h.
export function updatedText(fetchedAt: string, now: Date): string {
  const at = new Date(fetchedAt);
  const time = `${at.getHours()}:${String(at.getMinutes()).padStart(2, '0')}`;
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

// Where the «now» mark goes on the 24-hour strip, from 0 to 1.
export function dayFraction(now: Date): number {
  return (now.getHours() + now.getMinutes() / 60) / 24;
}

// «cerca de Lima», or «tu zona» when the city is unknown.
export function placeText(place: string | null): string {
  return place ? `cerca de ${place}` : 'tu zona';
}
