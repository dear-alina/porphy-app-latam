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
