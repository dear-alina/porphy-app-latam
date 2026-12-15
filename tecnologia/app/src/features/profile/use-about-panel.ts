import { useState } from 'react';
import { createPatientProfileStore } from '@/features/access-profile';
import { todayLocal } from '@/features/daily-log';
import { useServices } from '@/platform/use-services';
import { formatBirthDateInput, parseBirthDate } from '@/shared/domain/birth-date';
import type { Division } from '@/shared/domain/country';
import type { PatientProfile, Sex } from '@/shared/domain/profile';
import { aboutErrors, shortDate, typedDate, type AboutDraft } from './profile-rules';
import { identityLine, initials } from './summaries';
import type { PanelArgs } from './use-profile-screen';

// Two options since the phone test of 09-12 (decision 19). A saved «Prefiero no decirlo» shows as nothing
// chosen, and saving another change keeps it.
export const SEXES: readonly { value: Sex; label: string }[] = [
  { value: 'female', label: 'Femenino' },
  { value: 'male', label: 'Masculino' },
];

const draftOf = (p: PatientProfile): AboutDraft => ({
  givenNames: p.givenNames,
  familyNames: p.familyNames,
  birthDate: typedDate(p.birthDate),
  sex: p.sex,
  divisions: p.divisions,
});

const same = (a: AboutDraft, b: AboutDraft) =>
  a.givenNames === b.givenNames && a.familyNames === b.familyNames && a.birthDate === b.birthDate && a.sex === b.sex && a.divisions.join('/') === b.divisions.join('/');

// The chosen division at each level, from the top.
function chosen(top: readonly Division[], codes: readonly string[]): (Division | null)[] {
  let options = top;
  return codes.map((code) => {
    const found = options.find((d) => d.code === code) ?? null;
    options = found?.children ?? [];
    return found;
  });
}

// «Sobre mí»: the names, the birth date, the sex and the address, with the rules of onboarding (RF-06). What
// is saved goes to the phone first, and the home greets with the new name at once.
export function useAboutPanel(args: PanelArgs) {
  const { profile, uid, editing, locked, open, close } = args;
  const { localDb, content, clock } = useServices();
  const country = content.country();
  const today = todayLocal(new Date(clock.now()));
  const [draft, setDraft] = useState<AboutDraft>(() => draftOf(profile));
  const shownDraft = editing ? draft : draftOf(profile);
  const errors = aboutErrors(shownDraft, { today, adultAge: country.adultAge, requiredLevels: country.requiredLevels });
  const valid = !errors.givenNames && !errors.familyNames && !errors.birthDate && errors.divisions === undefined;
  const update = (change: Partial<AboutDraft>) => setDraft((d) => ({ ...d, ...change }));
  const places = chosen(country.divisions, profile.divisions);

  const levels = country.levels.map((label, i) => {
    let options: readonly Division[] = country.divisions;
    for (let up = 0; up < i; up++) options = options.find((d) => d.code === shownDraft.divisions[up])?.children ?? [];
    return {
      label,
      options,
      value: shownDraft.divisions[i] ?? null,
      enabled: i === 0 || !!shownDraft.divisions[i - 1],
      required: i < country.requiredLevels,
    };
  });

  return {
    editing,
    locked,
    // «Sobre mí» as a card (decision 18 of v1-resto-de-pantallas): the initials, the whole name and one line.
    identity: {
      initials: initials(profile),
      name: `${profile.givenNames} ${profile.familyNames}`.trim(),
      line: identityLine(profile, today, places.flatMap((p) => (p ? [p.name] : []))),
    },
    rows: [
      { label: 'Nombres', value: profile.givenNames || null },
      { label: 'Apellidos', value: profile.familyNames || null },
      { label: 'Fecha de nacimiento', value: profile.birthDate ? shortDate(profile.birthDate) : null },
      { label: 'Sexo', value: SEXES.find((s) => s.value === profile.sex)?.label ?? null },
      { label: 'País', value: country.code === profile.country ? country.name : profile.country },
      ...country.levels.map((label, i) => ({ label, value: places[i]?.name ?? null })),
    ],
    draft: shownDraft,
    errors,
    sexes: SEXES,
    levels,
    canSave: editing && valid && !same(draft, draftOf(profile)),
    edit: () => {
      if (locked) return;
      setDraft(draftOf(profile));
      open();
    },
    cancel: close,
    setGivenNames: (givenNames: string) => update({ givenNames }),
    setFamilyNames: (familyNames: string) => update({ familyNames }),
    setBirthDate: (typed: string) => update({ birthDate: formatBirthDateInput(typed) }),
    setSex: (sex: Sex) => update({ sex }),
    setDivision: (level: number, code: string) => update({ divisions: [...draft.divisions.slice(0, level), code] }),
    save: () => {
      const birthDate = parseBirthDate(draft.birthDate, today);
      if (!valid || !birthDate) return;
      createPatientProfileStore(localDb, uid).save({
        ...profile,
        givenNames: draft.givenNames.trim().replace(/\s+/g, ' '),
        familyNames: draft.familyNames.trim().replace(/\s+/g, ' '),
        birthDate,
        sex: draft.sex,
        divisions: draft.divisions,
      });
      close();
    },
  };
}

export type AboutPanelViewModel = ReturnType<typeof useAboutPanel>;
