import { daysBetween, shortDayLabel } from '@/shared/domain/date-label';
import type { FieldOption, LesionWords } from '@/shared/domain/profile';
import type { LocalDate } from './daily-entry';

// A skin lesion or reaction that lasts several days, followed day by day (RF-14, HU10, CU-05). Signs and
// causes are option codes, or her own words when she added one with «+ Añadir».
export type Compared = 'better' | 'same' | 'worse';
export type Duration = 'lt1' | '1-6' | '6-24'; // how long a lesion closed on its first day lasted
export type LesionPhoto = { readonly id: string; readonly date: LocalDate };
export type FollowUp = { readonly signs: readonly string[]; readonly compared: Compared | null };

export type Lesion = {
  readonly id: string;
  readonly startDate: LocalDate;
  readonly place: string | null;
  readonly cause: string | null;
  readonly signs: readonly string[];
  readonly followUps: Readonly<Record<LocalDate, FollowUp>>;
  readonly photos: readonly LesionPhoto[];
  readonly closedDate: LocalDate | null;
  readonly hours: Duration | null;
  readonly deletedAt: number | null; // «Borrar» waits for «Deshacer» before it is gone
  readonly createdAt: number;
};

export const PLACES: readonly FieldOption[] = [
  { code: 'hands', label: 'Manos' },
  { code: 'forearms', label: 'Antebrazos' },
  { code: 'face', label: 'Cara' },
  { code: 'neck', label: 'Cuello' },
];
export const COMPARED: readonly { code: Compared; label: string }[] = [
  { code: 'better', label: 'Mejor' },
  { code: 'same', label: 'Igual' },
  { code: 'worse', label: 'Peor' },
];
export const DURATIONS: readonly { code: Duration; label: string; said: string }[] = [
  { code: 'lt1', label: 'Menos de 1 h', said: 'menos de 1 hora' },
  { code: '1-6', label: '1 a 6 h', said: '1 a 6 horas' },
  { code: '6-24', label: '6 a 24 h', said: '6 a 24 horas' },
];

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// A code's words: the option's label, or her own words as they are.
export const wordOf = (options: readonly FieldOption[], code: string) => options.find((o) => o.code === code)?.label ?? code;

// Open on a day: started on or before it, not closed before or on it, not deleted.
export function openLesionsOn(lesions: readonly Lesion[], date: LocalDate): Lesion[] {
  return lesions
    .filter((l) => l.deletedAt === null && l.startDate <= date && (l.closedDate === null || date < l.closedDate))
    .sort((a, b) => a.startDate.localeCompare(b.startDate) || a.createdAt - b.createdAt);
}

export const dayNumber = (lesion: Lesion, date: LocalDate) => daysBetween(lesion.startDate, date) + 1;

// «día 4 · desde 1 dic»
export function sinceText(lesion: Lesion, date: LocalDate): string {
  return `día ${dayNumber(lesion, date)} · desde ${shortDayLabel(lesion.startDate, date)}`;
}

// The row's state on a day: «Nueva» the day it started, «Mejor», «Igual» or «Peor» once compared,
// «Actualizada» with a follow-up, «Actualizar» without one.
export function statusOn(lesion: Lesion, date: LocalDate): { label: string; tone: 'new' | 'todo' | Compared | 'done' } {
  if (date === lesion.startDate) return { label: 'Nueva', tone: 'new' };
  const f = lesion.followUps[date];
  if (f?.compared) return { label: COMPARED.find((c) => c.code === f.compared)!.label, tone: f.compared };
  if (f) return { label: 'Actualizada', tone: 'done' };
  return { label: 'Actualizar', tone: 'todo' };
}

// «La última vez (2 dic): Llagas»: the last day before this one with signs, the start included.
export function lastTimeText(lesion: Lesion, date: LocalDate, words: LesionWords): string | null {
  const notes: [LocalDate, readonly string[]][] = [[lesion.startDate, lesion.signs], ...Object.entries(lesion.followUps).map(([d, f]) => [d, f.signs] as [LocalDate, readonly string[]])];
  const before = notes.filter(([d, signs]) => d < date && signs.length > 0).sort(([a], [b]) => b.localeCompare(a))[0];
  if (!before) return null;
  return `La última vez (${shortDayLabel(before[0], date)}): ${before[1].map((c) => wordOf(words.signs, c)).join(', ')}`;
}

// «Lesión cerrada · 5 días», or the hours when it lasted less than a day.
export function closedText(lesion: Lesion, on: LocalDate, hours: Duration | null, words: LesionWords): string {
  const days = dayNumber(lesion, on);
  const span = hours ? DURATIONS.find((d) => d.code === hours)!.said : days === 1 ? '1 día' : `${days} días`;
  return `${capital(words.noun)} cerrada · ${span}`;
}

// What «Borrar» takes with it: «Se borran sus 2 fotos y lo que anotaste en 3 días. Tus días registrados se quedan.»
export function deleteText(lesion: Lesion): string {
  const days = new Set([lesion.startDate, ...Object.keys(lesion.followUps)]).size;
  const photos = lesion.photos.length;
  const what = photos === 0 ? 'Se borra lo que anotaste' : `Se borran ${photos === 1 ? 'su foto' : `sus ${photos} fotos`} y lo que anotaste`;
  return `${what} en ${days === 1 ? '1 día' : `${days} días`}. Tus días registrados se quedan.`;
}

export const placeText = (lesion: Lesion) => (lesion.place ? wordOf(PLACES, lesion.place) : 'Zona sin indicar');
export { capital as capitalWord };
