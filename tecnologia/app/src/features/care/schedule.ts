import { addDays, daysBetween, parseLocalDate, toLocalDate } from '@/shared/domain/date-label';
import type { Dose, Treatment } from './treatment';

// The pure rules of the doses (decision 6): which ones fall on a day, when the next one is, and whether 30 days went
// by without any. A time is HH:mm and a day YYYY-MM-DD, both of the phone.

export type Slot = { readonly date: string; readonly time: string };
export type Moment = { readonly date: string; readonly time: string };

export function momentOf(at: Date): Moment {
  const pad = (n: number) => String(n).padStart(2, '0');
  return { date: toLocalDate(at), time: `${pad(at.getHours())}:${pad(at.getMinutes())}` };
}

const later = (a: Moment, b: Moment) => a.date > b.date || (a.date === b.date && a.time > b.time);

// Months are counted from the first date, so the 31st falls on the last day of a shorter month and comes back.
function addMonths(date: string, months: number): string {
  const at = parseLocalDate(date);
  const day = at.getDate();
  const first = new Date(at.getFullYear(), at.getMonth() + months, 1, 12);
  const last = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  return toLocalDate(new Date(first.getFullYear(), first.getMonth(), Math.min(day, last), 12));
}

// The times a treatment's schedule puts on a day, whatever its state. «Según necesidad» and «Continuo» have none.
function scheduledTimes(t: Treatment, date: string): readonly string[] {
  const s = t.schedule;
  switch (s.mode) {
    case 'times':
      return date >= t.startedOn ? s.times : [];
    case 'days':
      return date >= t.startedOn && s.weekdays.includes(parseLocalDate(date).getDay()) ? s.times : [];
    case 'course':
      return date >= s.from && date <= s.to ? s.times : [];
    case 'every': {
      const [from, time] = s.lastTime.split('T');
      if (date <= from) return [];
      if (s.unit === 'months') {
        const a = parseLocalDate(from);
        const b = parseLocalDate(date);
        const months = (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth();
        return months > 0 && months % s.every === 0 && addMonths(from, months) === date ? [time] : [];
      }
      const step = s.unit === 'weeks' ? s.every * 7 : s.every;
      return daysBetween(from, date) % step === 0 ? [time] : [];
    }
    default:
      return [];
  }
}

// The doses that fall on a day, in order. Only an active treatment has any.
export function slotsOn(t: Treatment, date: string): readonly Slot[] {
  if (t.status !== 'active') return [];
  return [...scheduledTimes(t, date)].sort().map((time) => ({ date, time }));
}

const DAYS_AHEAD = 366 * 3; // «Cada 24 meses» still finds its next one

// The next dose after `now`, today's later ones included; null when there is none (as needed, ongoing, finished).
export function nextDose(t: Treatment, now: Moment): Slot | null {
  if (t.status !== 'active' || t.schedule.mode === 'as-needed' || t.schedule.mode === 'ongoing') return null;
  for (let i = 0; i <= DAYS_AHEAD; i++) {
    const slot = slotsOn(t, addDays(now.date, i)).find((s) => later(s, now));
    if (slot) return slot;
  }
  return null;
}

// The next reminder of the list: what the header's pill says.
export function nextReminder(treatments: readonly Treatment[], now: Moment): { treatment: Treatment; slot: Slot } | null {
  return treatments.reduce<{ treatment: Treatment; slot: Slot } | null>((first, treatment) => {
    const slot = treatment.remind ? nextDose(treatment, now) : null;
    return slot && (!first || later(first.slot, slot)) ? { treatment, slot } : first;
  }, null);
}

export const doseIdOf = (slot: Slot) => `${slot.date}_${slot.time.replace(':', '')}`;

// The newest first.
export const byNewest = (doses: readonly Dose[]): Dose[] => [...doses].sort((a, b) => (later(a, b) ? -1 : later(b, a) ? 1 : 0));

export function lastTaken(doses: readonly Dose[]): Dose | null {
  return byNewest(doses).find((d) => d.answer === 'yes') ?? null;
}

export const STILL_TAKING_AFTER_DAYS = 30;

// The day the question falls on: 30 days after the last dose noted, or after it was added to the app without any.
export function stillTakingDate(t: Treatment, doses: readonly Dose[]): string | null {
  if (t.status !== 'active' || t.schedule.mode === 'ongoing' || t.askedStillTakingAt !== null) return null;
  const added = toLocalDate(new Date(t.createdAt));
  const from = byNewest(doses)[0]?.date ?? (t.startedOn > added ? t.startedOn : added);
  return addDays(from, STILL_TAKING_AFTER_DAYS);
}

// «¿Lo sigues tomando?», once, and never for a «Continuo».
export function asksStillTaking(t: Treatment, doses: readonly Dose[], today: string): boolean {
  const on = stillTakingDate(t, doses);
  return on !== null && on <= today;
}
