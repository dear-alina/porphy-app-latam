import type { CountryProfile } from '@/shared/domain/country';
import { isAdult } from '@/shared/domain/age';
import { parseBirthDate } from '@/shared/domain/birth-date';
import { yearProblem } from '@/shared/domain/diagnosis-year';
import type { OnboardingDraft } from './draft';

// A field still needed, with the words of «Falta: …» and the field the line takes the focus to. `revise`: it is
// filled but wrong (a year in the future), so the line says «Revisa: …» for it (decision 21).
export type Missing = { readonly field: string; readonly label: string; readonly revise?: boolean };

// «Sobre ti». A caregiver cannot go on (RF-05) and an underage person neither (RF-06): those are not
// missing fields but stops, told apart by `stop`.
export function aboutYouStatus(draft: OnboardingDraft, country: CountryProfile, today: string) {
  if (draft.role === 'caregiver') return { stop: 'caregiver' as const, missing: [] as Missing[] };
  const missing: Missing[] = [];
  if (draft.role === null) missing.push({ field: 'role', label: 'quién usará la app' });
  if (draft.role === 'patient') {
    if (!draft.givenNames.trim()) missing.push({ field: 'givenNames', label: 'nombres' });
    if (!draft.familyNames.trim()) missing.push({ field: 'familyNames', label: 'apellidos' });
    const birth = parseBirthDate(draft.birthDate, today);
    if (!birth) missing.push({ field: 'birthDate', label: 'fecha de nacimiento' });
    if (draft.sex === null) missing.push({ field: 'sex', label: 'sexo asignado al nacer' });
    // Only the required levels; the ones below (the district in Peru) are optional.
    country.levels.slice(0, country.requiredLevels).forEach((level, i) => {
      if (!draft.divisions[i]) missing.push({ field: `division-${i}`, label: level.toLowerCase() });
    });
    if (birth && !isAdult(birth, today, country.adultAge)) return { stop: 'underage' as const, missing };
  }
  return { stop: null, missing };
}

// «Tu porfiria».
export function yourPorphyriaMissing(draft: OnboardingDraft, birthYear: number | null, currentYear: number): Missing[] {
  const missing: Missing[] = [];
  if (draft.diagnosed === null) missing.push({ field: 'diagnosed', label: 'si tienes un diagnóstico' });
  if (draft.diagnosed === true) {
    if (!draft.type) missing.push({ field: 'type', label: 'tipo de porfiria' });
    const year = draft.yearUnknown ? null : yearProblem(draft.year, birthYear, currentYear);
    if (year) missing.push({ field: 'year', label: 'año del diagnóstico', ...(year === 'empty' ? {} : { revise: true }) });
    if (draft.tests.length === 0) missing.push({ field: 'tests', label: 'cómo se confirmó' });
  }
  if (draft.diagnosed === false && !draft.family) missing.push({ field: 'family', label: 'familia de porfiria' });
  return missing;
}

// At most three fields and «y N más», so the footer stays short even with large text.
const SHOWN = 3;

export function missingLine(missing: readonly Missing[]): string | null {
  const lacking = missing.filter((m) => !m.revise);
  const wrong = missing.filter((m) => m.revise);
  const parts: string[] = [];
  if (lacking.length) {
    const shown = lacking.slice(0, SHOWN).map((m) => m.label).join(', ');
    const rest = lacking.length - SHOWN;
    parts.push(rest > 0 ? `Falta: ${shown} y ${rest} más` : `Falta: ${shown}`);
  }
  if (wrong.length) parts.push(`Revisa: ${wrong.map((m) => m.label).join(', ')}`);
  return parts.length ? parts.join('. ') : null;
}
