import { isFor, type Audience, type CommunityEvent } from '@/shared/domain/content';
import { clockLabelOf } from '@/shared/domain/clock-time';
import { shortDayLabel, toLocalDate } from '@/shared/domain/date-label';
import type { PorphyriaType } from '@/shared/domain/profile';

// The events a person can see (RF-31): the open ones and those of their type or family, still to finish, by date.
export function visibleEvents(events: readonly CommunityEvent[], type: PorphyriaType, now: number): CommunityEvent[] {
  return events
    .filter((e) => e.audience === 'all' || isFor([e.audience], type))
    .filter((e) => Date.parse(e.startsAt) + e.durationMinutes * 60_000 > now)
    .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
}

const WEEKDAY = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

// «Mié 16 dic · 6:00 p. m. · En línea», in the phone's zone.
export function eventWhen(e: CommunityEvent): string {
  const at = new Date(e.startsAt);
  return `${WEEKDAY[at.getDay()]} ${shortDayLabel(toLocalDate(at))} · ${clockLabelOf(at)} · ${e.online ? 'En línea' : 'Presencial'}`;
}

const GROUP: Partial<Record<Audience, string>> = { hepatic: 'porfirias agudas', cutaneous: 'porfirias cutáneas' };
export const audienceText = (audience: CommunityEvent['audience']) => (audience === 'all' ? 'Abierto a todos' : `Grupo de ${GROUP[audience] ?? audience}`);

// The calendar file says «Encuentro UPA» and when: never the event's name, its group nor its id, which may name a
// type of porphyria.
export function eventIcs(e: Pick<CommunityEvent, 'startsAt' | 'durationMinutes'>, now: number): string {
  const utc = (ms: number) => new Date(ms).toISOString().replace(/[-:]|\.\d{3}/g, '');
  const start = Date.parse(e.startsAt);
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//UPA//ES',
    'BEGIN:VEVENT',
    `UID:${utc(start)}@encuentro-upa`,
    `DTSTAMP:${utc(now)}`,
    `DTSTART:${utc(start)}`,
    `DTEND:${utc(start + e.durationMinutes * 60_000)}`,
    'SUMMARY:Encuentro UPA',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}
