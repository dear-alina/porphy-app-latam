import { useState } from 'react';
import type { BloodType, EmergencyContact, EmergencyInfo } from '@/shared/domain/profile';
import { BLOOD_TYPES, MAX_CONTACTS, allergiesError, contactErrors, heightError, typedNumber, weightError, withAllergy } from './profile-rules';

export const EMPTY_EMERGENCY: EmergencyInfo = { bloodType: null, hasAllergies: null, allergies: [], heightCm: null, weightKg: null, contacts: [] };

type Draft = {
  readonly bloodType: BloodType | null;
  readonly hasAllergies: boolean | null;
  readonly allergies: readonly string[];
  readonly newAllergy: string;
  readonly height: string;
  readonly weight: string;
  readonly contacts: readonly EmergencyContact[];
};

const draftOf = (e: EmergencyInfo): Draft => ({
  bloodType: e.bloodType,
  hasAllergies: e.hasAllergies,
  allergies: e.allergies,
  newAllergy: '',
  height: e.heightCm === null ? '' : String(e.heightCm),
  weight: e.weightKg === null ? '' : String(e.weightKg).replace('.', ','),
  contacts: e.contacts,
});

const EMPTY_CONTACT: EmergencyContact = { givenNames: '', familyNames: '', phone: '' };

// The editor of what the emergency card shows (RF-10): «Mi perfil» uses it in «Para urgencias», and the
// card can use it the first time it opens (S3-A). `start` loads what is saved; `result` gives what to save.
export function useEmergencyEditor() {
  const [draft, setDraft] = useState<Draft>(() => draftOf(EMPTY_EMERGENCY));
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
    contacts: draft.contacts.map((c) => ({ givenNames: c.givenNames.trim(), familyNames: c.familyNames.trim(), phone: c.phone.trim() })),
  });
  const setContact = (i: number, change: Partial<EmergencyContact>) => update({ contacts: draft.contacts.map((c, j) => (j === i ? { ...c, ...change } : c)) });

  return {
    draft,
    errors,
    valid,
    changed: JSON.stringify(result()) !== JSON.stringify(saved),
    bloodTypes: BLOOD_TYPES,
    canAddContact: draft.contacts.length < MAX_CONTACTS,
    result,
    start: (e: EmergencyInfo) => {
      setSaved(e);
      setDraft(draftOf(e));
    },
    setBloodType: (bloodType: BloodType) => update({ bloodType }),
    setHasAllergies: (yes: boolean) => update({ hasAllergies: yes }),
    setNewAllergy: (newAllergy: string) => update({ newAllergy }),
    addAllergy: () => update({ allergies: withAllergy(draft.allergies, draft.newAllergy), newAllergy: '' }),
    removeAllergy: (name: string) => update({ allergies: draft.allergies.filter((a) => a !== name) }),
    setHeight: (height: string) => update({ height: height.replace(/[^\d]/g, '').slice(0, 3) }),
    setWeight: (weight: string) => update({ weight: weight.replace(/[^\d,.]/g, '').slice(0, 5) }),
    setContactGivenNames: (i: number, givenNames: string) => setContact(i, { givenNames }),
    setContactFamilyNames: (i: number, familyNames: string) => setContact(i, { familyNames }),
    setContactPhone: (i: number, phone: string) => setContact(i, { phone: phone.replace(/[^\d +]/g, '') }),
    addContact: () => {
      if (draft.contacts.length < MAX_CONTACTS) update({ contacts: [...draft.contacts, EMPTY_CONTACT] });
    },
    removeContact: (i: number) => update({ contacts: draft.contacts.filter((_, j) => j !== i) }),
  };
}

export type EmergencyEditorModel = ReturnType<typeof useEmergencyEditor>;
