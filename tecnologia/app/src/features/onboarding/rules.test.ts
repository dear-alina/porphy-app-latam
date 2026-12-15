import { PERU } from '@/platform/synthetic/country';
import { ageOn, isAdult } from '@/shared/domain/age';
import { birthDateError, birthDateWords, formatBirthDateInput, joinBirthDate, parseBirthDate, splitBirthDate, typedBirthDate } from '@/shared/domain/birth-date';
import { buildProfile } from './build-profile';
import { isValidDiagnosisYear } from '@/shared/domain/diagnosis-year';
import { EMPTY_DRAFT, type OnboardingDraft } from './draft';
import { aboutYouStatus, missingLine, yourPorphyriaMissing } from './missing';

const TODAY = '2026-12-02';

describe('age', () => {
  it('counts the birthday itself', () => {
    expect(ageOn('2008-12-02', TODAY)).toBe(18);
    expect(ageOn('2008-12-03', TODAY)).toBe(17);
    expect(isAdult('2008-12-02', TODAY, 18)).toBe(true);
    expect(isAdult('2008-12-03', TODAY, 18)).toBe(false);
  });

  it('someone born on 29 February comes of age on 1 March', () => {
    expect(isAdult('2008-02-29', '2026-02-28', 18)).toBe(false);
    expect(isAdult('2008-02-29', '2026-03-01', 18)).toBe(true);
  });
});

describe('birth date', () => {
  it('reads the three boxes as a local date, with one or two digits for the day and the month', () => {
    expect(parseBirthDate('07/03/1990', TODAY)).toBe('1990-03-07');
    expect(parseBirthDate('7/3/1990', TODAY)).toBe('1990-03-07');
  });

  it('Una fecha que no existe: 31, 02 and 1996 says it in the field', () => {
    expect(birthDateError('31/02/1996', TODAY)).toBe('Esa fecha no existe.');
    expect(parseBirthDate('31/02/1996', TODAY)).toBeNull();
    expect(birthDateError('31/02/', TODAY)).toBeNull(); // still typing
    expect(birthDateError('14/03/1996', TODAY)).toBeNull();
  });

  it('says the date in words with the Spanish months', () => {
    expect(birthDateWords('1996-03-14')).toBe('14 de marzo de 1996');
    expect(typedBirthDate('1996-03-14')).toBe('14/03/1996');
  });

  it('joins the boxes and keeps only their digits', () => {
    expect(joinBirthDate({ day: '14', month: '3', year: '19960' })).toBe('14/3/1996');
    expect(joinBirthDate({ day: '', month: '', year: '' })).toBe('');
    expect(splitBirthDate('14/03/')).toEqual({ day: '14', month: '03', year: '' });
  });

  it('rejects empty, impossible and future dates', () => {
    expect(parseBirthDate('', TODAY)).toBeNull();
    expect(parseBirthDate('31/02/1990', TODAY)).toBeNull();
    expect(parseBirthDate('29/02/2023', TODAY)).toBeNull();
    expect(parseBirthDate('03/12/2026', TODAY)).toBeNull();
  });

  it('adds the slashes while typing', () => {
    expect(formatBirthDateInput('0703')).toBe('07/03');
    expect(formatBirthDateInput('07031990')).toBe('07/03/1990');
  });
});

describe('diagnosis year', () => {
  it('between the birth year and this year', () => {
    expect(isValidDiagnosisYear('2015', 1990, 2026)).toBe(true);
    expect(isValidDiagnosisYear('1985', 1990, 2026)).toBe(false);
    expect(isValidDiagnosisYear('2027', 1990, 2026)).toBe(false);
    expect(isValidDiagnosisYear('15', 1990, 2026)).toBe(false);
  });
});

const PATIENT: OnboardingDraft = {
  ...EMPTY_DRAFT,
  role: 'patient',
  givenNames: 'Ana',
  familyNames: 'Quispe',
  birthDate: '07/03/1990',
  sex: 'female',
  divisions: ['08', '0801', '080101'],
};

describe('«Sobre ti»', () => {
  it('asks who the app is for first', () => {
    expect(aboutYouStatus(EMPTY_DRAFT, PERU, TODAY).missing.map((m) => m.field)).toEqual(['role']);
  });

  it('a caregiver cannot go on (RF-05)', () => {
    expect(aboutYouStatus({ ...EMPTY_DRAFT, role: 'caregiver' }, PERU, TODAY).stop).toBe('caregiver');
  });

  it('lists what is missing in order, with the country levels', () => {
    const status = aboutYouStatus({ ...PATIENT, familyNames: '', divisions: ['08'] }, PERU, TODAY);
    expect(missingLine(status.missing)).toBe('Falta: apellidos, provincia');
  });

  it('the district is optional in Peru', () => {
    expect(aboutYouStatus({ ...PATIENT, divisions: ['08', '0801'] }, PERU, TODAY)).toEqual({ stop: null, missing: [] });
  });

  it('the footer line shows three fields and how many more', () => {
    const status = aboutYouStatus({ ...EMPTY_DRAFT, role: 'patient' }, PERU, TODAY);
    expect(missingLine(status.missing)).toBe('Falta: nombres, apellidos, fecha de nacimiento y 3 más');
  });

  it('stops an underage person without calling it an error (RF-06)', () => {
    expect(aboutYouStatus({ ...PATIENT, birthDate: '03/12/2008' }, PERU, TODAY).stop).toBe('underage');
  });

  it('nothing missing for a complete adult patient', () => {
    expect(aboutYouStatus(PATIENT, PERU, TODAY)).toEqual({ stop: null, missing: [] });
  });
});

describe('«Tu porfiria»', () => {
  it('with a diagnosis: type, year or «No recuerdo», and the test', () => {
    const draft = { ...PATIENT, diagnosed: true };
    expect(yourPorphyriaMissing(draft, 1990, 2026).map((m) => m.field)).toEqual(['type', 'year', 'tests']);
    expect(yourPorphyriaMissing({ ...draft, type: 'AIP', yearUnknown: true, tests: ['biochemical'] }, 1990, 2026)).toEqual([]);
  });

  it('an impossible year asks to check it, not that it is missing', () => {
    expect(missingLine(yourPorphyriaMissing({ ...PATIENT, diagnosed: true, type: 'AIP', year: '2030', tests: ['genetic'] }, 1990, 2026))).toBe(
      'Revisa: año del diagnóstico',
    );
    expect(missingLine(yourPorphyriaMissing({ ...PATIENT, diagnosed: true, year: '2030' }, 1990, 2026))).toBe(
      'Falta: tipo de porfiria, cómo se confirmó. Revisa: año del diagnóstico',
    );
  });

  it('without a diagnosis: only the family', () => {
    expect(yourPorphyriaMissing({ ...PATIENT, diagnosed: false }, 1990, 2026).map((m) => m.field)).toEqual(['family']);
  });
});

describe('buildProfile', () => {
  const ctx = { country: 'PE', today: TODAY, termsVersion: 'v1', now: 1000, cloudCopy: false };

  it('AIP with a year', () => {
    const profile = buildProfile({ ...PATIENT, diagnosed: true, type: 'AIP', year: '2015', tests: ['biochemical', 'genetic'] }, ctx);
    expect(profile.porphyria).toEqual({ diagnosed: true, type: 'AIP', year: 2015, tests: ['biochemical', 'genetic'] });
    expect(profile.birthDate).toBe('1990-03-07');
    expect(profile.cloudCopyAuthorizedAt).toBeNull();
  });

  it('AIP without remembering the year', () => {
    const profile = buildProfile({ ...PATIENT, diagnosed: true, type: 'AIP', year: '2015', yearUnknown: true, tests: ['genetic'] }, ctx);
    expect(profile.porphyria).toEqual({ diagnosed: true, type: 'AIP', year: null, tests: ['genetic'] });
  });

  it('without a diagnosis it keeps the family, and other conditions without blanks', () => {
    const profile = buildProfile(
      { ...PATIENT, diagnosed: false, family: 'cutaneous', hasOtherConditions: true, otherConditions: [' Asma ', ''] },
      { ...ctx, cloudCopy: true },
    );
    expect(profile.porphyria).toEqual({ diagnosed: false, family: 'cutaneous' });
    expect(profile.otherConditions).toEqual(['Asma']);
    expect(profile.termsAccepted).toEqual({ version: 'v1', at: 1000 });
    expect(profile.cloudCopyAuthorizedAt).toBe(1000);
  });
});
