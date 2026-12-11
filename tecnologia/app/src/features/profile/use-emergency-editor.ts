import { useState } from 'react';
import { phoneCountriesFor, phoneCountry, readPhone, storedPhone, type PhoneCountry } from '@/shared/domain/phone';
import type { BloodType, EmergencyInfo } from '@/shared/domain/profile';
import { BLOOD_TYPES, MAX_CONTACTS, allergiesError, contactErrors, heightError, typedNumber, weightError, withAllergy, type ContactDraft } from './profile-rules';
import { cleanWeight } from '@/shared/domain/limits';

export const EMPTY_EMERGENCY: EmergencyInfo = { bloodType: null, hasAllergies: null, allergies: [], heightCm: null, weightKg: null, contacts: [] };

type Draft = {
  readonly bloodType: BloodType | null;
  readonly hasAllergies: boolean | null;
  readonly allergies: readonly string[];
  readonly newAllergy: string;
  readonly addingAllergy: boolean; // «+ Añadir otra alergia» opened the field
  readonly height: string;
  readonly weight: string;
  readonly contacts: readonly ContactDraft[];
};

const draftOf = (e: EmergencyInfo, countryIso: string): Draft => ({
  bloodType: e.bloodType,
  hasAllergies: e.hasAllergies,
  allergies: e.allergies,
  newAllergy: '',
  addingAllergy: false,
  height: e.heightCm === null ? '' : String(e.heightCm),
  weight: e.weightKg === null ? '' : String(e.weightKg).replace('.', ','),
  contacts: e.contacts.map((c) => {
    const phone = readPhone(c.phone, countryIso);
    return { givenNames: c.givenNames, familyNames: c.familyNames, country: phone.country.iso, digits: phone.digits };
  }),
});

// The editor of what the emergency card shows (RF-10): «Mi perfil» uses it in «Para urgencias», and the
// card can use it the first time it opens (S3-A). `start` loads what is saved, with the profile's country for the
// phones; `result` gives what to save.
export function useEmergencyEditor() {
  const [countryIso, setCountryIso] = useState('PE');
  const [draft, setDraft] = useState<Draft>(() => draftOf(EMPTY_EMERGENCY, 'PE'));
  const [saved, setSaved] = useState<EmergencyInfo>(EMPTY_EMERGENCY);
  const update = (change: Partial<Draft>) => setDraft((d) => ({ ...d, ...change }));

  const errors = {
    height: heightError(draft.height) ?? null,
    weight: weightError(draft.weight) ?? null,
    allergies: allergiesError(draft.hasAllergies, draft.allergies) ?? null,
    contacts: draft.contacts.map(contactErrors),
  };
  const valid = !errors.height && !errors.weight && !errors.allergies && errors.contacts.every((e) => !e.givenNames && !e.phone);
  const result = (): EmergencyInfo => ({
    bloodType: draft.bloodType,
    hasAllergies: draft.hasAllergies,
    allergies: draft.hasAllergies ? draft.allergies : [],
    heightCm: typedNumber(draft.height),
    weightKg: typedNumber(draft.weight),
    contacts: draft.contacts.map((c) => ({ givenNames: c.givenNames.trim(), familyNames: c.familyNames.trim(), phone: storedPhone(phoneCountry(c.country), c.digits) })),
  });
  const setContact = (i: number, change: Partial<ContactDraft>) => update({ contacts: draft.contacts.map((c, j) => (j === i ? { ...c, ...change } : c)) });

  return {
    draft,
    errors,
    valid,
    changed: JSON.stringify(result()) !== JSON.stringify(saved),
    bloodTypes: BLOOD_TYPES,
    canAddContact: draft.contacts.length < MAX_CONTACTS,
    // The allergy field: open with none yet, or after «+ Añadir otra alergia».
    allergyField: draft.allergies.length === 0 || draft.addingAllergy ? (draft.allergies.length === 0 ? 'Añadir alergia' : 'Añadir otra alergia') : null,
    phoneCountries: phoneCountriesFor(countryIso),
    contactCountry: (i: number) => phoneCountry(draft.contacts[i]?.country ?? countryIso),
    result,
    start: (e: EmergencyInfo, profileCountry: string) => {
      setCountryIso(profileCountry);
      setSaved(e);
      setDraft(draftOf(e, profileCountry));
    },
    setBloodType: (bloodType: BloodType) => update({ bloodType }),
    setHasAllergies: (yes: boolean) => update({ hasAllergies: yes }),
    setNewAllergy: (newAllergy: string) => update({ newAllergy }),
    addAllergy: () => update({ allergies: withAllergy(draft.allergies, draft.newAllergy), newAllergy: '', addingAllergy: false }),
    openAllergyField: () => update({ addingAllergy: true }),
    removeAllergy: (name: string) => update({ allergies: draft.allergies.filter((a) => a !== name) }),
    setHeight: (height: string) => update({ height: height.replace(/[^\d]/g, '').slice(0, 3) }),
    setWeight: (weight: string) => update({ weight: cleanWeight(weight) }),
    setContactGivenNames: (i: number, givenNames: string) => setContact(i, { givenNames }),
    setContactFamilyNames: (i: number, familyNames: string) => setContact(i, { familyNames }),
    setContactCountry: (i: number, c: PhoneCountry) => setContact(i, { country: c.iso, digits: (draft.contacts[i]?.digits ?? '').slice(0, Math.max(...c.lengths)) }),
    setContactDigits: (i: number, digits: string) => setContact(i, { digits }),
    addContact: () => {
      if (draft.contacts.length < MAX_CONTACTS) update({ contacts: [...draft.contacts, { givenNames: '', familyNames: '', country: countryIso, digits: '' }] });
    },
    removeContact: (i: number) => update({ contacts: draft.contacts.filter((_, j) => j !== i) }),
  };
}

export type EmergencyEditorModel = ReturnType<typeof useEmergencyEditor>;
