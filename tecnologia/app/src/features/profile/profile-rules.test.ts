import {
  aboutErrors,
  allergiesError,
  contactErrors,
  diagnosisText,
  heightError,
  shortDate,
  surgeryErrors,
  surgeryText,
  testsChoice,
  testsOf,
  toSurgery,
  typedDate,
  weightError,
  withAllergy,
} from './profile-rules';

const RULES = { today: '2026-12-09', adultAge: 18, requiredLevels: 2 };
const ANA = { givenNames: 'Ana', familyNames: 'Quispe', birthDate: '07/03/1990', sex: 'female' as const, divisions: ['08', '0801'] };

describe('Sobre mí', () => {
  it('a complete adult has no errors', () => {
    expect(aboutErrors(ANA, RULES)).toEqual({});
  });

  it('says which name is missing, in the field', () => {
    expect(aboutErrors({ ...ANA, givenNames: '  ' }, RULES).givenNames).toBe('Escribe tus nombres.');
    expect(aboutErrors({ ...ANA, familyNames: '' }, RULES).familyNames).toBe('Escribe tus apellidos.');
  });

  it('uses the age rule of onboarding, with its text', () => {
    expect(aboutErrors({ ...ANA, birthDate: '09/12/2011' }, RULES).birthDate).toBe('Necesitas tener 18 años o más.');
    expect(aboutErrors({ ...ANA, birthDate: '09/12/2008' }, RULES).birthDate).toBeUndefined();
    expect(aboutErrors({ ...ANA, birthDate: '31/02/1990' }, RULES).birthDate).toBe('Escribe la fecha como DD/MM/AAAA.');
    expect(aboutErrors({ ...ANA, birthDate: '' }, RULES).birthDate).toBe('Escribe tu fecha de nacimiento.');
  });

  it('points to the first required level still to choose', () => {
    expect(aboutErrors({ ...ANA, divisions: ['08'] }, RULES).divisions).toBe(1);
    expect(aboutErrors({ ...ANA, divisions: ['08', '0801', '080101'] }, RULES).divisions).toBeUndefined();
  });

  it('shows a saved date as typed', () => {
    expect(typedDate('1990-03-07')).toBe('07/03/1990');
    expect(shortDate('2026-11-12')).toBe('12 nov 2026');
  });
});

describe('surgeries', () => {
  const rules = { birthYear: 1990, currentYear: 2026 };

  it('a year without a month is fine, and reads «Colecistectomía · 2018»', () => {
    const s = { name: 'Colecistectomía', month: null, year: '2018' };
    expect(surgeryErrors(s, rules)).toEqual({});
    expect(surgeryText(toSurgery(s))).toBe('Colecistectomía · 2018');
    expect(surgeryText(toSurgery({ ...s, month: 3 }))).toBe('Colecistectomía · mar 2018');
    expect(surgeryText(toSurgery({ ...s, year: '' }))).toBe('Colecistectomía');
  });

  it('never a month without a year', () => {
    expect(surgeryErrors({ name: 'Apendicectomía', month: 3, year: '' }, rules).year).toBe('Falta: el año de la cirugía');
  });

  it('a name of 80 letters at most, and a year since birth', () => {
    expect(surgeryErrors({ name: 'a'.repeat(81), month: null, year: '' }, rules).name).toBe('Hasta 80 letras.');
    expect(surgeryErrors({ name: 'a'.repeat(80), month: null, year: '' }, rules).name).toBeUndefined();
    expect(surgeryErrors({ name: '', month: null, year: '' }, rules).name).toBe('Escribe el nombre de la cirugía.');
    expect(surgeryErrors({ name: 'x', month: null, year: '1985' }, rules).year).toBeDefined();
    expect(surgeryErrors({ name: 'x', month: null, year: '2030' }, rules).year).toBeDefined();
  });
});

describe('the diagnosis', () => {
  it('one test or both, as one choice', () => {
    expect(testsChoice(['biochemical', 'genetic'])).toBe('both');
    expect(testsChoice([])).toBeNull();
    expect(testsOf('both')).toEqual(['biochemical', 'genetic']);
    expect(diagnosisText(['biochemical'], 2019)).toBe('Bioquímica · 2019');
    expect(diagnosisText(['biochemical', 'genetic'], null)).toBe('Bioquímica y genética');
    expect(diagnosisText([], null)).toBeNull();
  });
});

describe('Para urgencias', () => {
  it('a height from 40 to 250 cm and a weight from 2 to 300 kg; empty is fine', () => {
    expect(heightError('400')).toBe('La talla va de 40 a 250 cm.');
    expect(heightError('39')).toBeDefined();
    expect(heightError('165')).toBeUndefined();
    expect(heightError('')).toBeUndefined();
    expect(weightError('301')).toBe('El peso va de 2 a 300 kg.');
    expect(weightError('62,5')).toBeUndefined();
    expect(weightError('abc')).toBeDefined();
  });

  it('a contact needs a name and a phone', () => {
    expect(contactErrors({ givenNames: '', familyNames: '', country: 'PE', digits: '' })).toEqual({ givenNames: 'Escribe su nombre.', phone: 'Escribe su celular.' });
    expect(contactErrors({ givenNames: 'Rosa', familyNames: '', country: 'PE', digits: '987654321' })).toEqual({});
    expect(contactErrors({ givenNames: 'Rosa', familyNames: '', country: 'PE', digits: '98765' })).toEqual({ phone: 'En Perú son 8 o 9 números.' });
  });

  it('«Sí» to allergies asks for at least one, and the same one is not added twice', () => {
    expect(allergiesError(true, [])).toBe('Añade al menos una alergia.');
    expect(allergiesError(false, [])).toBeUndefined();
    expect(withAllergy([], ' penicilina ')).toEqual(['Penicilina']);
    expect(withAllergy(['Penicilina'], 'PENICILINA')).toEqual(['Penicilina']);
  });
});
