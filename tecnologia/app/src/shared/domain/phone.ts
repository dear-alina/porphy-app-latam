// Phone numbers with their country code (decision 18 of v1-perfil-y-cuenta): the specialist's phone and each
// emergency contact's. The table says how many digits each country uses, without its code; where there are
// two, it is a landline with its city code or a mobile (in Peru, 01 234 5678 or 987 654 321).

export type PhoneCountry = { readonly iso: string; readonly name: string; readonly dial: string; readonly flag: string; readonly lengths: readonly number[] };

// The 19 countries of Latin America, in alphabetical order.
export const PHONE_COUNTRIES: readonly PhoneCountry[] = [
  { iso: 'AR', name: 'Argentina', dial: '54', flag: '🇦🇷', lengths: [10] },
  { iso: 'BO', name: 'Bolivia', dial: '591', flag: '🇧🇴', lengths: [8] },
  { iso: 'BR', name: 'Brasil', dial: '55', flag: '🇧🇷', lengths: [10, 11] },
  { iso: 'CL', name: 'Chile', dial: '56', flag: '🇨🇱', lengths: [9] },
  { iso: 'CO', name: 'Colombia', dial: '57', flag: '🇨🇴', lengths: [10] },
  { iso: 'CR', name: 'Costa Rica', dial: '506', flag: '🇨🇷', lengths: [8] },
  { iso: 'CU', name: 'Cuba', dial: '53', flag: '🇨🇺', lengths: [8] },
  { iso: 'EC', name: 'Ecuador', dial: '593', flag: '🇪🇨', lengths: [8, 9] },
  { iso: 'SV', name: 'El Salvador', dial: '503', flag: '🇸🇻', lengths: [8] },
  { iso: 'GT', name: 'Guatemala', dial: '502', flag: '🇬🇹', lengths: [8] },
  { iso: 'HN', name: 'Honduras', dial: '504', flag: '🇭🇳', lengths: [8] },
  { iso: 'MX', name: 'México', dial: '52', flag: '🇲🇽', lengths: [10] },
  { iso: 'NI', name: 'Nicaragua', dial: '505', flag: '🇳🇮', lengths: [8] },
  { iso: 'PA', name: 'Panamá', dial: '507', flag: '🇵🇦', lengths: [7, 8] },
  { iso: 'PY', name: 'Paraguay', dial: '595', flag: '🇵🇾', lengths: [8, 9] },
  { iso: 'PE', name: 'Perú', dial: '51', flag: '🇵🇪', lengths: [8, 9] },
  { iso: 'DO', name: 'República Dominicana', dial: '1', flag: '🇩🇴', lengths: [10] },
  { iso: 'UY', name: 'Uruguay', dial: '598', flag: '🇺🇾', lengths: [8] },
  { iso: 'VE', name: 'Venezuela', dial: '58', flag: '🇻🇪', lengths: [10] },
];

const PERU = PHONE_COUNTRIES.find((c) => c.iso === 'PE')!;

export const phoneCountry = (iso: string): PhoneCountry => PHONE_COUNTRIES.find((c) => c.iso === iso) ?? PERU;

// The profile's country first, then the others in alphabetical order.
export const phoneCountriesFor = (profileIso: string): readonly PhoneCountry[] => {
  const first = phoneCountry(profileIso);
  return [first, ...PHONE_COUNTRIES.filter((c) => c !== first)];
};

const maxDigits = (c: PhoneCountry) => Math.max(...c.lengths);

// What she types, as digits only, never longer than the country allows.
export const typedDigits = (text: string, c: PhoneCountry): string => text.replace(/\D/g, '').slice(0, maxDigits(c));

// The digits in groups, as they are said: 987 654 321, 7123 4567, 55 1234 5678.
const GROUPS: Record<number, readonly number[]> = { 7: [3, 4], 8: [4, 4], 9: [3, 3, 3], 10: [3, 3, 4], 11: [2, 5, 4] };
export function groupDigits(digits: string): string {
  const sizes = GROUPS[digits.length];
  if (!sizes) return digits.replace(/(\d{3})(?=\d)/g, '$1 ');
  const parts: string[] = [];
  let at = 0;
  for (const size of sizes) {
    parts.push(digits.slice(at, at + size));
    at += size;
  }
  return parts.join(' ');
}

// «8 o 9», «7 u 8», «10 u 11»: «u» before a number said with «o» (ocho, once).
const countText = (lengths: readonly number[]) => {
  if (lengths.length === 1) return String(lengths[0]);
  const [a, b] = lengths;
  return `${a} ${b === 8 || b === 11 ? 'u' : 'o'} ${b}`;
};

// Too few digits for the country. Nothing typed is not an error here: each form says when the phone is required.
export function phoneError(digits: string, c: PhoneCountry): string | undefined {
  if (!digits || c.lengths.includes(digits.length)) return undefined;
  return `En ${c.name} son ${countText(c.lengths)} números.`;
}

// Kept with its code, so the emergency card shows it ready to call from another country: «+51 987654321».
export const storedPhone = (c: PhoneCountry, digits: string): string => (digits ? `+${c.dial} ${digits}` : '');

// Reads a saved number. One saved before, without a code, belongs to the profile's country.
export function readPhone(stored: string, profileIso: string): { country: PhoneCountry; digits: string } {
  const text = stored.trim();
  if (text.startsWith('+')) {
    const all = text.replace(/\D/g, '');
    const country = [...PHONE_COUNTRIES].sort((a, b) => b.dial.length - a.dial.length).find((c) => all.startsWith(c.dial));
    if (country) return { country, digits: all.slice(country.dial.length) };
  }
  return { country: phoneCountry(profileIso), digits: text.replace(/\D/g, '') };
}

// How a saved number reads in a panel: «+51 987 654 321».
export function shownPhone(stored: string, profileIso: string): string {
  if (!stored.trim()) return '';
  const { country, digits } = readPhone(stored, profileIso);
  return `+${country.dial} ${groupDigits(digits)}`;
}
