import { PHONE_COUNTRIES, groupDigits, phoneCountriesFor, phoneCountry, phoneError, readPhone, shownPhone, storedPhone, typedDigits } from './phone';

describe('phone with its country code', () => {
  it('has the 19 countries of the table, the profile country first', () => {
    expect(PHONE_COUNTRIES).toHaveLength(19);
    const list = phoneCountriesFor('PE');
    expect(list[0].name).toBe('Perú');
    expect(list.slice(1).map((c) => c.name)).toEqual(PHONE_COUNTRIES.filter((c) => c.iso !== 'PE').map((c) => c.name));
  });

  it.each([
    ['AR', 10, 10],
    ['BO', 8, 8],
    ['BR', 10, 11],
    ['CL', 9, 9],
    ['CO', 10, 10],
    ['CR', 8, 8],
    ['CU', 8, 8],
    ['EC', 8, 9],
    ['SV', 8, 8],
    ['GT', 8, 8],
    ['HN', 8, 8],
    ['MX', 10, 10],
    ['NI', 8, 8],
    ['PA', 7, 8],
    ['PY', 8, 9],
    ['PE', 8, 9],
    ['DO', 10, 10],
    ['UY', 8, 8],
    ['VE', 10, 10],
  ])('%s takes from %i to %i digits and never more', (iso, min, max) => {
    const c = phoneCountry(iso);
    expect(typedDigits('1'.repeat(max + 3), c)).toHaveLength(max);
    expect(phoneError('1'.repeat(max), c)).toBeUndefined();
    expect(phoneError('1'.repeat(min), c)).toBeUndefined();
    expect(phoneError('1'.repeat(min - 1), c)).toMatch(new RegExp(`^En ${c.name} son `));
  });

  it('says how many digits, with «u» before ocho and once', () => {
    expect(phoneError('98765', phoneCountry('PE'))).toBe('En Perú son 8 o 9 números.');
    expect(phoneError('123', phoneCountry('PA'))).toBe('En Panamá son 7 u 8 números.');
    expect(phoneError('123', phoneCountry('BR'))).toBe('En Brasil son 10 u 11 números.');
    expect(phoneError('123', phoneCountry('CL'))).toBe('En Chile son 9 números.');
    expect(phoneError('', phoneCountry('CL'))).toBeUndefined();
  });

  it('keeps only digits, and groups them as they are said', () => {
    expect(typedDigits('987-654 321', phoneCountry('PE'))).toBe('987654321');
    expect(groupDigits('987654321')).toBe('987 654 321');
    expect(groupDigits('71234567')).toBe('7123 4567');
    expect(groupDigits('5512345678')).toBe('551 234 5678');
  });

  it('is saved with its code, and read back', () => {
    expect(storedPhone(phoneCountry('PE'), '987654321')).toBe('+51 987654321');
    expect(storedPhone(phoneCountry('PE'), '')).toBe('');
    expect(readPhone('+591 71234567', 'PE')).toEqual({ country: phoneCountry('BO'), digits: '71234567' });
    expect(readPhone('+51 987654321', 'PE')).toEqual({ country: phoneCountry('PE'), digits: '987654321' });
    expect(readPhone('+1 8095551234', 'PE').country.name).toBe('República Dominicana');
  });

  it('a number saved before, without a code, belongs to the profile country', () => {
    expect(readPhone('987 654 321', 'PE')).toEqual({ country: phoneCountry('PE'), digits: '987654321' });
    expect(shownPhone('987654321', 'PE')).toBe('+51 987 654 321');
    expect(shownPhone('', 'PE')).toBe('');
  });
});
