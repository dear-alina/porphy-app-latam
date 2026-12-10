import { useState } from 'react';
import { createPatientProfileStore } from '@/features/access-profile';
import { useLastHospitalStay } from '@/features/daily-log';
import { useServices } from '@/platform/use-services';
import { isValidDiagnosisYear } from '@/shared/domain/diagnosis-year';
import { phoneCountriesFor, phoneCountry, phoneError, readPhone, shownPhone, storedPhone, type PhoneCountry } from '@/shared/domain/phone';
import type { PatientProfile } from '@/shared/domain/profile';
import {
  MONTHS,
  diagnosisText,
  shortDate,
  surgeryErrors,
  surgeryText,
  testsChoice,
  testsOf,
  toSurgery,
  toSurgeryDraft,
  type SurgeryDraft,
  type TestsChoice,
} from './profile-rules';
import { typeLabel } from './type-label';
import type { PanelArgs } from './use-profile-screen';

export const TESTS: readonly { value: TestsChoice; label: string }[] = [
  { value: 'biochemical', label: 'Bioquímica' },
  { value: 'genetic', label: 'Genética' },
  { value: 'both', label: 'Las dos' },
];

// «Sin mes» first: the month is optional, and never without a year.
export const MONTH_OPTIONS = [{ code: '0', name: 'Sin mes' }, ...MONTHS.map((m, i) => ({ code: String(i + 1), name: m.charAt(0).toUpperCase() + m.slice(1) }))];

type HealthDraft = {
  readonly tests: TestsChoice | null;
  readonly year: string;
  readonly yearUnknown: boolean;
  readonly surgeries: readonly SurgeryDraft[];
  readonly specialist: boolean; // «+ Añadir especialista» opened it, or there was one
  readonly specialistName: string;
  readonly specialistCountry: string; // ISO code of the phone's country
  readonly specialistDigits: string;
};

const draftOf = (p: PatientProfile): HealthDraft => {
  const phone = readPhone(p.specialist?.phone ?? '', p.country);
  return {
    tests: p.porphyria.diagnosed ? testsChoice(p.porphyria.tests) : null,
    year: p.porphyria.diagnosed && p.porphyria.year !== null ? String(p.porphyria.year) : '',
    yearUnknown: p.porphyria.diagnosed ? p.porphyria.year === null : false,
    surgeries: (p.surgeries ?? []).map(toSurgeryDraft),
    specialist: !!p.specialist,
    specialistName: p.specialist?.name ?? '',
    specialistCountry: phone.country.iso,
    specialistDigits: phone.digits,
  };
};

const EMPTY_SURGERY: SurgeryDraft = { name: '', month: null, year: '' };

// «Mi salud»: the porphyria with how it was confirmed, the past surgeries, the last hospital stay (read only,
// from the log) and the specialist. The type itself changes in the sheet «Cambiar tu tipo».
export function useHealthPanel(args: PanelArgs) {
  const { profile, uid, editing, locked, open, close } = args;
  const { localDb, clock } = useServices();
  const lastStay = useLastHospitalStay();
  const [draft, setDraft] = useState<HealthDraft>(() => draftOf(profile));
  const update = (change: Partial<HealthDraft>) => setDraft((d) => ({ ...d, ...change }));
  const diagnosed = profile.porphyria.diagnosed;
  const birthYear = Number(profile.birthDate.slice(0, 4)) || null;
  const currentYear = new Date(clock.now()).getFullYear();

  const surgeryChecks = draft.surgeries.map((s) => surgeryErrors(s, { birthYear, currentYear }));
  const yearError =
    diagnosed && !draft.yearUnknown
      ? !draft.year.trim()
        ? 'Falta: año del diagnóstico'
        : isValidDiagnosisYear(draft.year.trim(), birthYear, currentYear)
          ? null
          : 'Escribe un año de 4 cifras, desde tu nacimiento.'
      : null;
  const testsMissing = diagnosed && draft.tests === null;
  const specialistCountry = phoneCountry(draft.specialistCountry);
  const specialistPhoneError = draft.specialist ? (phoneError(draft.specialistDigits, specialistCountry) ?? null) : null;
  const valid = !yearError && !testsMissing && !specialistPhoneError && surgeryChecks.every((e) => !e.name && !e.year);
  const changed = JSON.stringify(draft) !== JSON.stringify(draftOf(profile));
  const surgeries = profile.surgeries ?? [];
  const setSurgery = (i: number, change: Partial<SurgeryDraft>) => update({ surgeries: draft.surgeries.map((s, j) => (j === i ? { ...s, ...change } : s)) });

  return {
    editing,
    locked,
    porphyria: {
      name: typeLabel(profile.porphyria),
      detail: profile.porphyria.diagnosed ? (diagnosisText(profile.porphyria.tests, profile.porphyria.year) ?? 'Sin añadir') : 'Sin diagnóstico',
    },
    surgeriesText: surgeries.length ? surgeries.map(surgeryText).join('\n') : null,
    lastStay: lastStay ? shortDate(lastStay) : null,
    specialistRows: [
      { label: 'Nombre', value: profile.specialist?.name || null },
      { label: 'Teléfono', value: shownPhone(profile.specialist?.phone ?? '', profile.country) || null },
    ],
    // The editor
    diagnosed,
    tests: TESTS,
    draft,
    yearError,
    testsMissing,
    surgeryErrors: surgeryChecks,
    months: MONTH_OPTIONS,
    canSave: editing && valid && changed,
    // «Guardar» is off because something is missing or wrong: «Revisa lo marcado arriba.»
    blocked: editing && changed && !valid,
    specialistCountry,
    specialistCountries: phoneCountriesFor(profile.country),
    specialistPhoneError,
    edit: () => {
      if (locked) return;
      setDraft(draftOf(profile));
      open();
    },
    cancel: close,
    setTests: (tests: TestsChoice) => update({ tests }),
    setYear: (year: string) => update({ year: year.replace(/\D/g, '').slice(0, 4) }),
    setYearUnknown: (yearUnknown: boolean) => update({ yearUnknown, year: yearUnknown ? '' : draft.year }),
    setSurgeryName: (i: number, name: string) => setSurgery(i, { name }),
    setSurgeryMonth: (i: number, code: string) => setSurgery(i, { month: code === '0' ? null : Number(code) }),
    setSurgeryYear: (i: number, year: string) => setSurgery(i, { year: year.replace(/\D/g, '').slice(0, 4) }),
    addSurgery: () => update({ surgeries: [...draft.surgeries, EMPTY_SURGERY] }),
    removeSurgery: (i: number) => update({ surgeries: draft.surgeries.filter((_, j) => j !== i) }),
    addSpecialist: () => update({ specialist: true }),
    removeSpecialist: () => update({ specialist: false, specialistName: '', specialistDigits: '' }),
    setSpecialistName: (specialistName: string) => update({ specialistName }),
    setSpecialistCountry: (c: PhoneCountry) => update({ specialistCountry: c.iso, specialistDigits: draft.specialistDigits.slice(0, Math.max(...c.lengths)) }),
    setSpecialistDigits: (specialistDigits: string) => update({ specialistDigits }),
    save: () => {
      if (!valid) return;
      const name = draft.specialist ? draft.specialistName.trim() : '';
      const phone = draft.specialist ? storedPhone(specialistCountry, draft.specialistDigits) : '';
      const porphyria =
        profile.porphyria.diagnosed && draft.tests
          ? { ...profile.porphyria, tests: testsOf(draft.tests), year: draft.yearUnknown ? null : Number(draft.year) }
          : profile.porphyria;
      createPatientProfileStore(localDb, uid).save({
        ...profile,
        porphyria,
        surgeries: draft.surgeries.map(toSurgery),
        specialist: name || phone ? { name, phone } : null,
      });
      close();
    },
  };
}

export type HealthPanelViewModel = ReturnType<typeof useHealthPanel>;
