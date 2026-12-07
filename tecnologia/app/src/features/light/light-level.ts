import { UV_LEVEL_LABEL, uvLevel, type LightReading, type UvLevel } from '@/shared/domain/light';

export type HourLevel = UvLevel | 'none';

// «Índice UV 7 · Alto hoy», the screen's title.
export function lightTitle(reading: LightReading): string {
  return `Índice UV ${reading.uvMax} · ${UV_LEVEL_LABEL[reading.level]} hoy`;
}

// «Índice UV 7 · alto», the home card's fact.
export function lightFact(reading: LightReading): string {
  return `Índice UV ${reading.uvMax} · ${UV_LEVEL_LABEL[reading.level].toLowerCase()}`;
}

// «Índice UV 7 · Alto», the last reading when it could not be updated.
export function lastReadingText(reading: LightReading): string {
  return `Índice UV ${reading.uvMax} · ${UV_LEVEL_LABEL[reading.level]}`;
}

// The stretch of the day's highest level: «Alto de 10:00 a 15:00», or «Bajo todo el día».
export function peakText(reading: LightReading): string {
  if (reading.peak.level === 'low') return 'Bajo todo el día';
  return `${UV_LEVEL_LABEL[reading.peak.level]} de ${reading.peak.from} a ${reading.peak.to}`;
}

// The hours without sun are not a level.
export function hourLevels(hourly: readonly number[]): HourLevel[] {
  return hourly.map((value) => (value < 0.05 ? 'none' : uvLevel(value)));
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

// Where the «now» mark goes on the 24-hour strip, from 0 to 1.
export function dayFraction(now: Date): number {
  return (now.getHours() + now.getMinutes() / 60) / 24;
}

// «Cerca de Lima», or «Tu zona» when the city is unknown.
export function placeText(place: string | null): string {
  return place ? `Cerca de ${place}` : 'Tu zona';
}
