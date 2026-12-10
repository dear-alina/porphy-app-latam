import { isAdult } from '@/shared/domain/age';
import { parseBirthDate } from '@/shared/domain/birth-date';
import { isValidDiagnosisYear } from '@/shared/domain/diagnosis-year';
import type { BloodType, DiagnosisTest, Sex, Surgery } from '@/shared/domain/profile';
import { phoneCountry, phoneError } from '@/shared/domain/phone';

// The rules of «Mi perfil», pure: the same as onboarding for the personal data (RF-06), and the limits of the
// surgeries, the height, the weight and the contacts. Each error is the text the field says.

export const SURGERY_NAME_MAX = 80;
export const MAX_CONTACTS = 3;
export const HEIGHT_CM = { min: 40, max: 250 } as const;
export const WEIGHT_KG = { min: 2, max: 300 } as const;

// ---- Sobre mí

export type AboutDraft = {
  readonly givenNames: string;
  readonly familyNames: string;
  readonly birthDate: string; // typed DD/MM/AAAA
  readonly sex: Sex;
  readonly divisions: readonly string[];
};

export type AboutErrors = { givenNames?: string; familyNames?: string; birthDate?: string; divisions?: number };

// `divisions`: the first required level still to choose.
export function aboutErrors(draft: AboutDraft, rules: { today: string; adultAge: number; requiredLevels: number }): AboutErrors {
  const errors: AboutErrors = {};
  if (!draft.givenNames.trim()) errors.givenNames = 'Escribe tus nombres.';
  if (!draft.familyNames.trim()) errors.familyNames = 'Escribe tus apellidos.';
  const birth = parseBirthDate(draft.birthDate, rules.today);
  if (!draft.birthDate.trim()) errors.birthDate = 'Escribe tu fecha de nacimiento.';
  else if (!birth) errors.birthDate = 'Escribe la fecha como DD/MM/AAAA.';
  else if (!isAdult(birth, rules.today, rules.adultAge)) errors.birthDate = `Necesitas tener ${rules.adultAge} años o más.`;
  for (let i = 0; i < rules.requiredLevels; i++) {
    if (!draft.divisions[i]) {
      errors.divisions = i;
      break;
    }
  }
  return errors;
}

// YYYY-MM-DD → DD/MM/AAAA, as the field shows it.
export const typedDate = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}`;

// ---- Mi salud

export const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'] as const;
const SHORT_MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'] as const;

// «12 nov 2026», from YYYY-MM-DD.
export const shortDate = (iso: string) => `${Number(iso.slice(8, 10))} ${SHORT_MONTHS[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}`;

export type SurgeryDraft = { readonly name: string; readonly month: number | null; readonly year: string };

export function surgeryErrors(s: SurgeryDraft, rules: { birthYear: number | null; currentYear: number }): { name?: string; year?: string } {
  const errors: { name?: string; year?: string } = {};
  if (!s.name.trim()) errors.name = 'Escribe el nombre de la cirugía.';
  else if (s.name.trim().length > SURGERY_NAME_MAX) errors.name = `Hasta ${SURGERY_NAME_MAX} letras.`;
  if (!s.year.trim()) {
    if (s.month !== null) errors.year = 'Falta: el año de la cirugía';
  } else if (!isValidDiagnosisYear(s.year.trim(), rules.birthYear, rules.currentYear)) errors.year = 'Escribe un año de 4 cifras, desde tu nacimiento.';
  return errors;
}

export const toSurgery = (s: SurgeryDraft): Surgery => ({ name: s.name.trim().replace(/\s+/g, ' '), year: s.year.trim() ? Number(s.year) : null, month: s.year.trim() ? s.month : null });
export const toSurgeryDraft = (s: Surgery): SurgeryDraft => ({ name: s.name, month: s.month, year: s.year === null ? '' : String(s.year) });

// «Colecistectomía · mar 2018», «Colecistectomía · 2018» or the name alone.
export function surgeryText(s: Surgery): string {
  if (s.year === null) return s.name;
  return s.month ? `${s.name} · ${SHORT_MONTHS[s.month - 1]} ${s.year}` : `${s.name} · ${s.year}`;
}

// How the diagnosis was confirmed, as one choice: one test or both.
export type TestsChoice = 'biochemical' | 'genetic' | 'both';
export const testsChoice = (tests: readonly DiagnosisTest[]): TestsChoice | null =>
  tests.length === 2 ? 'both' : tests[0] === 'biochemical' ? 'biochemical' : tests[0] === 'genetic' ? 'genetic' : null;
export const testsOf = (choice: TestsChoice): DiagnosisTest[] => (choice === 'both' ? ['biochemical', 'genetic'] : [choice]);

// «Bioquímica · 2019», «Bioquímica y genética», or null when nothing is known.
export function diagnosisText(tests: readonly DiagnosisTest[], year: number | null): string | null {
  const choice = testsChoice(tests);
  const how = choice === 'both' ? 'Bioquímica y genética' : choice === 'biochemical' ? 'Bioquímica' : choice === 'genetic' ? 'Genética' : null;
  const parts = [how, year === null ? null : String(year)].filter(Boolean);
  return parts.length ? parts.join(' · ') : null;
}

// ---- Para urgencias

export const BLOOD_TYPES: readonly { value: BloodType; label: string; wide?: boolean }[] = [
  { value: 'A+', label: 'A+' },
  { value: 'A-', label: 'A−' },
  { value: 'B+', label: 'B+' },
  { value: 'B-', label: 'B−' },
  { value: 'AB+', label: 'AB+' },
  { value: 'AB-', label: 'AB−' },
  { value: 'O+', label: 'O+' },
  { value: 'O-', label: 'O−' },
  { value: 'unknown', label: 'No lo sé', wide: true },
];
export const bloodLabel = (b: BloodType) => BLOOD_TYPES.find((o) => o.value === b)?.label ?? b;

// A number typed with a comma or a point; null when empty or not a number.
export function typedNumber(typed: string): number | null {
  const t = typed.trim().replace(',', '.');
  if (!t || !/^\d+(\.\d+)?$/.test(t)) return null;
  return Number(t);
}

const inRange = (typed: string, range: { min: number; max: number }) => {
  if (!typed.trim()) return true;
  const n = typedNumber(typed);
  return n !== null && n >= range.min && n <= range.max;
};

export const heightError = (typed: string) => (inRange(typed, HEIGHT_CM) ? undefined : `La talla va de ${HEIGHT_CM.min} a ${HEIGHT_CM.max} cm.`);
export const weightError = (typed: string) => (inRange(typed, WEIGHT_KG) ? undefined : `El peso va de ${WEIGHT_KG.min} a ${WEIGHT_KG.max} kg.`);

// A contact being edited: its phone as the country and the digits typed (decision 18).
export type ContactDraft = { readonly givenNames: string; readonly familyNames: string; readonly country: string; readonly digits: string };

export function contactErrors(c: ContactDraft): { givenNames?: string; phone?: string } {
  const errors: { givenNames?: string; phone?: string } = {};
  if (!c.givenNames.trim()) errors.givenNames = 'Escribe su nombre.';
  if (!c.digits) errors.phone = 'Escribe su celular.';
  else {
    const short = phoneError(c.digits, phoneCountry(c.country));
    if (short) errors.phone = short;
  }
  return errors;
}

export const allergiesError = (has: boolean | null, list: readonly string[]) => (has === true && list.length === 0 ? 'Añade al menos una alergia.' : undefined);

// A new allergy: trimmed and not already in the list, whatever its accents or capitals.
export function withAllergy(list: readonly string[], typed: string): readonly string[] {
  const name = typed.trim().replace(/\s+/g, ' ');
  if (!name) return list;
  const key = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  if (list.some((a) => key(a) === key(name))) return list;
  return [...list, name.charAt(0).toUpperCase() + name.slice(1)];
}
