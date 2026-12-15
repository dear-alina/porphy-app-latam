// One rule per kind of field (decision 20 of v1-perfil-y-cuenta): how long it can be, which characters it takes and
// its keyboard. What a rule does not take simply does not go in while typing, with no error; ranges are checked when
// saving. References: E.164 (15 digits), RFC 3696 (254 for an email) and Material 3 (a counter for long limits).

export type FieldKind = 'personName' | 'email' | 'shortName' | 'surgeryName' | 'word' | 'note' | 'year' | 'height' | 'weight' | 'minutes' | 'doseAmount';

export type Keyboard = 'default' | 'email-address' | 'number-pad' | 'decimal-pad';

export type FieldRule = {
  readonly max: number; // characters
  readonly keyboard: Keyboard;
  readonly clean: (typed: string) => string; // keeps what the kind takes, within `max`
  readonly counter: 'always' | 'near'; // the note always shows «45/500»; the rest, at 5 or less from the limit
};

// Letters as written in Latin America: accents, ü and ñ (no \p{L}, to stay safe on every JS engine).
const LETTER = "A-Za-zÀ-ÖØ-öø-ÿ";
const DIGIT = '0-9';

const keepOnly = (allowed: string) => (t: string) => t.replace(new RegExp(`[^${allowed}]`, 'g'), '');
const noDoubleSpaces = (t: string) => t.replace(/ {2,}/g, ' ');

// Names of people: letters, spaces, apostrophes, hyphens and the point of «Dra.»; it starts with a letter («María José»,
// «D'Alessandro», «Dra. Rojas»).
const personName = (t: string) => noDoubleSpaces(keepOnly(`${LETTER} '’.-`)(t)).replace(new RegExp(`^[^${LETTER}]+`), '');

// Short names of things (a disease, an allergy, a specialty): letters, digits, spaces and - ( ) / , . — no emojis.
const shortName = (t: string) => noDoubleSpaces(keepOnly(`${LETTER}${DIGIT} \\-()/,.`)(t)).replace(/^ +/, '');

// The weight: up to 3 whole digits, one comma and 2 decimals; a point becomes a comma («72.456» → «72,45»).
export function cleanWeight(typed: string): string {
  const t = typed.replace(/\./g, ',').replace(/[^0-9,]/g, '');
  const [whole = '', ...rest] = t.split(',');
  const wholePart = whole.slice(0, 3);
  if (rest.length === 0) return wholePart;
  return `${wholePart},${rest.join('').slice(0, 2)}`;
}

// The amount of a dose: up to 5 whole digits, one comma and 2 decimals («2,5», «10000»).
export function cleanDoseAmount(typed: string): string {
  const [whole = '', ...rest] = typed.replace(/\./g, ',').replace(/[^0-9,]/g, '').split(',');
  return rest.length === 0 ? whole.slice(0, 5) : `${whole.slice(0, 5)},${rest.join('').slice(0, 2)}`;
}

const digits = (n: number) => (t: string) => t.replace(/\D/g, '').slice(0, n);

// The minutes in the light of one day: from 0 to 720 (12 hours).
export const MAX_LIGHT_MINUTES = 720;
const clampDigits = (t: string, max: number) => {
  const d = digits(String(max).length)(t);
  return d && Number(d) > max ? String(max) : d;
};

const within = (max: number, clean: (t: string) => string) => (t: string) => clean(t).slice(0, max);

export const FIELD_RULES: Record<FieldKind, FieldRule> = {
  personName: { max: 40, keyboard: 'default', clean: within(40, personName), counter: 'near' },
  email: { max: 254, keyboard: 'email-address', clean: within(254, (t) => t.replace(/\s/g, '').toLowerCase()), counter: 'near' },
  shortName: { max: 40, keyboard: 'default', clean: within(40, shortName), counter: 'near' },
  surgeryName: { max: 60, keyboard: 'default', clean: within(60, shortName), counter: 'near' },
  word: { max: 30, keyboard: 'default', clean: within(30, shortName), counter: 'near' },
  // Free text, emojis too; never two empty lines in a row.
  note: { max: 500, keyboard: 'default', clean: within(500, (t) => t.replace(/\n{3,}/g, '\n\n')), counter: 'always' },
  year: { max: 4, keyboard: 'number-pad', clean: digits(4), counter: 'near' },
  height: { max: 3, keyboard: 'number-pad', clean: digits(3), counter: 'near' },
  weight: { max: 6, keyboard: 'decimal-pad', clean: cleanWeight, counter: 'near' },
  doseAmount: { max: 8, keyboard: 'decimal-pad', clean: cleanDoseAmount, counter: 'near' },
  minutes: { max: 3, keyboard: 'number-pad', clean: (t) => clampDigits(t, MAX_LIGHT_MINUTES), counter: 'near' },
};

// «45/500», or null when it should not show: always for the note; for the rest, at 5 or less from the limit, and
// never for numbers (their few digits are obvious).
export function counterText(kind: FieldKind, value: string): string | null {
  const rule = FIELD_RULES[kind];
  if (rule.keyboard !== 'default' && rule.keyboard !== 'email-address') return null;
  if (rule.counter === 'always' || rule.max - value.length <= 5) return `${value.length}/${rule.max}`;
  return null;
}
