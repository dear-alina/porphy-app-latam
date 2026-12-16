// A time of the day, typed in one field with the numeric keyboard and kept as HH:mm (24 hours).

// Puts the «:» while typing: «0900» and «900» read «09:00» and «9:00», «2130» reads «21:30».
export function cleanTime(typed: string): string {
  const colon = typed.indexOf(':');
  const digits = typed.replace(/\D/g, '').slice(0, 4);
  if (!digits) return '';
  const oneDigitHour = colon === 1 || digits[0] > '2' || (digits.length > 1 && Number(digits.slice(0, 2)) > 23);
  const hour = digits.slice(0, oneDigitHour ? 1 : 2);
  const minutes = digits.slice(hour.length, hour.length + 2);
  return minutes ? `${hour}:${minutes}` : colon > 0 && colon === hour.length ? `${hour}:` : hour;
}

// HH:mm, or null when it is not a whole time yet.
export function parseTime(typed: string): string | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(typed.trim());
  if (!m || Number(m[1]) > 23 || Number(m[2]) > 59) return null;
  return `${m[1].padStart(2, '0')}:${m[2]}`;
}

// Only a time that cannot be is an error; one half typed is not.
export function timeError(typed: string): string | null {
  return /^\d{1,2}:\d{2}$/.test(typed) && !parseTime(typed) ? 'Esa hora no existe.' : null;
}

// The time as people read it here (decision 21): «9:00 a. m.», «9:00 p. m.», «12:00 p. m.» at noon and «12:00 a. m.» at
// midnight. It is kept as HH:mm (24 h) everywhere; only what is shown and typed is in 12 h.
export type Half = 'am' | 'pm';
export const HALF_LABEL: Record<Half, string> = { am: 'a. m.', pm: 'p. m.' };

export function to12(time: string): { time: string; half: Half } {
  const [h, m] = time.split(':').map(Number);
  return { time: `${h % 12 === 0 ? 12 : h % 12}:${String(m).padStart(2, '0')}`, half: h < 12 ? 'am' : 'pm' };
}

export function clockLabel(time: string): string {
  const t = to12(time);
  return `${t.time} ${HALF_LABEL[t.half]}`;
}

// A Date's time, as clockLabel.
export const clockLabelOf = (at: Date) => clockLabel(`${at.getHours()}:${String(at.getMinutes()).padStart(2, '0')}`);

// While typing in 12 h: «900» reads «9:00», «1130» reads «11:30»; the hour goes from 1 to 12.
export function cleanTime12(typed: string): string {
  const colon = typed.indexOf(':');
  const digits = typed.replace(/\D/g, '').slice(0, 4);
  if (!digits) return '';
  const oneDigitHour = colon === 1 || digits[0] > '1' || (digits.length > 1 && Number(digits.slice(0, 2)) > 12) || digits.slice(0, 2) === '00';
  const hour = digits.slice(0, oneDigitHour ? 1 : 2);
  const minutes = digits.slice(hour.length, hour.length + 2);
  return minutes ? `${hour}:${minutes}` : colon > 0 && colon === hour.length ? `${hour}:` : hour;
}

// HH:mm (24 h) from a time typed in 12 h and its half, or null when it is not a whole time yet.
export function from12(typed: string, half: Half): string | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(typed.trim());
  if (!m) return null;
  const h = Number(m[1]);
  if (h < 1 || h > 12 || Number(m[2]) > 59) return null;
  const h24 = (h % 12) + (half === 'pm' ? 12 : 0);
  return `${String(h24).padStart(2, '0')}:${m[2]}`;
}

export function timeError12(typed: string): string | null {
  return /^\d{1,2}:\d{2}$/.test(typed) && !from12(typed, 'am') ? 'Esa hora no existe.' : null;
}
