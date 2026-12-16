import { clockLabel, to12 } from '@/shared/domain/clock-time';
import { addDays, toLocalDate } from '@/shared/domain/date-label';

// The one plan of the notices (decision 7), pure: what «Lo programado» shows is what the phone will show.
// The order of the kinds is their priority when a day has more than three.
export const NOTICE_KINDS = ['treatment', 'event', 'still-taking', 'daily'] as const;
export type NoticeKind = (typeof NOTICE_KINDS)[number];
export const MAX_PER_DAY = 3;
export const PLANNED_DAYS = 14; // scheduled ahead, so a week without opening the app still has its reminders
export const SHOWN_DAYS = 7;
const QUESTION_TIME = '10:00';
const HOUR = 60 * 60 * 1000;

export type NoticePrefs = { readonly treatments: boolean; readonly stillTaking: boolean; readonly daily: boolean; readonly dailyTime: string; readonly events: boolean };
export const DEFAULT_PREFS: NoticePrefs = { treatments: true, stillTaking: true, daily: false, dailyTime: '20:00', events: true };

export type Notice = { readonly id: string; readonly kind: NoticeKind; readonly date: string; readonly time: string; readonly at: number; readonly text: string; readonly route: string };
export type PlanInput = {
  readonly now: Date;
  readonly prefs: NoticePrefs;
  readonly doseTimes: (date: string) => readonly string[]; // HH:mm of the doses with a reminder still without an answer
  readonly questionDates: readonly string[]; // the days «¿Lo sigues tomando?» falls on
  readonly events: readonly { readonly eventId: string; readonly startsAt: string }[];
  readonly loggedToday: boolean;
};

const shown = (time: string) => clockLabel(time); // «9:00 a. m.» (decision 21)
// None of them names the illness, a treatment, a symptom or a value.
export const noticeText = {
  treatment: (time: string) => `Toca tu tratamiento de ${to12(time).time.startsWith('1:') ? 'la' : 'las'} ${shown(time)}`, // it already ends in «a. m.» or «p. m.»
  event: () => 'Tu evento empieza en 1 hora.',
  'still-taking': () => '¿Sigues con uno de tus tratamientos? Revísalo en Cuidados.',
  daily: () => '¿Registras tu día?',
} satisfies Record<NoticeKind, (time: string) => string>;
const ROUTES: Record<NoticeKind, string> = { treatment: '/care', event: '/community', 'still-taking': '/care', daily: '/log' };

const atOf = (date: string, time: string) => {
  const [y, m, d] = date.split('-').map(Number);
  const [h, min] = time.split(':').map(Number);
  return new Date(y, m - 1, d, h, min).getTime();
};
const timeOf = (at: Date) => `${String(at.getHours()).padStart(2, '0')}:${String(at.getMinutes()).padStart(2, '0')}`;

export function planNotices({ now, prefs, doseTimes, questionDates, events, loggedToday }: PlanInput): readonly Notice[] {
  const today = toLocalDate(now);
  const notice = (kind: NoticeKind, date: string, time: string, key = time.replace(':', '')): Notice => ({
    id: `${kind}-${date}-${key}`,
    kind,
    date,
    time,
    at: atOf(date, time),
    text: noticeText[kind](time),
    route: ROUTES[kind],
  });
  const soon = !prefs.events
    ? []
    : events.map((e) => {
        const at = new Date(new Date(e.startsAt).getTime() - HOUR);
        return notice('event', toLocalDate(at), timeOf(at), e.eventId);
      });
  return Array.from({ length: PLANNED_DAYS }, (_, i) => addDays(today, i)).flatMap((date) => {
    const all = [
      // Two treatments at the same time are one notice.
      ...(prefs.treatments ? [...new Set(doseTimes(date))].sort().map((time) => notice('treatment', date, time)) : []),
      ...soon.filter((n) => n.date === date).sort((a, b) => a.at - b.at),
      ...(prefs.stillTaking && questionDates.includes(date) ? [notice('still-taking', date, QUESTION_TIME)] : []),
      ...(prefs.daily && !(date === today && loggedToday) ? [notice('daily', date, prefs.dailyTime)] : []),
    ];
    return all
      .filter((n) => n.at > now.getTime())
      .slice(0, MAX_PER_DAY)
      .sort((a, b) => a.at - b.at);
  });
}

const KIND_LABEL: Record<NoticeKind, string> = { treatment: 'Tratamiento', event: 'Evento', 'still-taking': 'Pregunta sobre un tratamiento', daily: 'Registrar el día' };
const WEEKDAY = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

// «Lo programado»: the next seven days, by day and hour.
export function shownPlan(plan: readonly Notice[], today: string): readonly { date: string; title: string; items: readonly { id: string; time: string; label: string }[] }[] {
  const last = addDays(today, SHOWN_DAYS - 1);
  const dates = [...new Set(plan.filter((n) => n.date <= last).map((n) => n.date))];
  return dates.map((date) => ({
    date,
    title: date === today ? 'Hoy' : date === addDays(today, 1) ? 'Mañana' : `${WEEKDAY[new Date(atOf(date, '12:00')).getDay()]} ${Number(date.slice(8))}`,
    items: plan.filter((n) => n.date === date).map((n) => ({ id: n.id, time: shown(n.time), label: KIND_LABEL[n.kind] })),
  }));
}
export const countText = (n: number) => (n === 0 ? 'Ningún aviso' : n === 1 ? '1 aviso' : `${n} avisos`);
