import { useMemo, useState, useSyncExternalStore } from 'react';
import { todayLocal } from '@/features/daily-log';
import { useServices } from '@/platform/use-services';
import type { DiagnosedType, DiagnosisTest, Family } from '@/shared/domain/profile';
import { parseBirthDate } from '@/shared/domain/birth-date';
import { yearError } from '@/shared/domain/diagnosis-year';
import { missingLine, yourPorphyriaMissing } from './missing';
import { createOnboardingDraftStore } from './onboarding-draft-store';

// «Tu porfiria»: the type, or the family without a diagnosis (RF-02, RF-03), and other conditions (HU02).
export function useYourPorphyria() {
  const { keyValue, clock } = useServices();
  const store = useMemo(() => createOnboardingDraftStore(keyValue), [keyValue]);
  const draft = useSyncExternalStore(store.subscribe, store.read);
  const today = todayLocal(new Date(clock.now()));
  const birth = parseBirthDate(draft.birthDate, today);
  const birthYear = birth ? Number(birth.slice(0, 4)) : null;
  const currentYear = Number(today.slice(0, 4));
  const missing = yourPorphyriaMissing(draft, birthYear, currentYear);
  // The year says what is wrong once its field was left, never while typing; an empty year is told by «Falta: …».
  const [yearLeft, setYearLeft] = useState(false);
  const typedYearError = draft.diagnosed && !draft.yearUnknown && yearLeft ? yearError(draft.year, { birthYear, currentYear, emptyText: null }) : null;

  const conditions = draft.otherConditions.length > 0 ? draft.otherConditions : [''];

  return {
    draft,
    conditions,
    missing,
    missingLine: missingLine(missing),
    canContinue: missing.length === 0,
    yearError: typedYearError,
    leaveYear: () => setYearLeft(true),
    setDiagnosed: (diagnosed: boolean) => store.update({ diagnosed }),
    setType: (type: DiagnosedType) => store.update({ type }),
    setYear: (typed: string) => store.update({ year: typed.replace(/\D/g, '').slice(0, 4), yearUnknown: false }),
    // «No lo recuerdo» empties the year.
    setYearUnknown: (yearUnknown: boolean) => store.update({ yearUnknown, year: yearUnknown ? '' : draft.year }),
    setTests: (tests: DiagnosisTest[]) => store.update({ tests }),
    setFamily: (family: Family) => store.update({ family }),
    setHasOtherConditions: (hasOtherConditions: boolean) => store.update({ hasOtherConditions }),
    setCondition: (index: number, name: string) => store.update({ otherConditions: conditions.map((c, i) => (i === index ? name : c)) }),
    addCondition: () => store.update({ otherConditions: [...conditions, ''] }),
    back: () => store.update({ step: 'about-you' }),
    continue: () => {
      if (missing.length > 0) return false;
      store.update({ step: 'terms' });
      return true;
    },
  };
}

export type YourPorphyriaViewModel = ReturnType<typeof useYourPorphyria>;
