import { ALL_PROFILES, type PorphyriaType } from '@/shared/domain/profile';
import { todayLabel } from '@/shared/domain/date-label';
import { greeting } from './greeting';
import { todayFact } from './today-fact';

describe('greeting', () => {
  it.each([
    [9, 'Buenos días, Ana.'],
    [15, 'Buenas tardes, Ana.'],
    [21, 'Buenas noches, Ana.'],
    [3, 'Buenas noches, Ana.'],
  ])('at %s h says «%s» with the first name only', (hour, text) => {
    expect(greeting(new Date(2026, 11, 4, hour), 'Ana María')).toBe(text);
  });

  it('without a name, just the greeting', () => {
    expect(greeting(new Date(2026, 11, 4, 9), null)).toBe('Buenos días.');
  });

  it('writes the date in Spanish', () => {
    expect(todayLabel(new Date(2026, 11, 4))).toBe('viernes, 4 de diciembre');
  });
});

describe('the «Hoy» fact for the eleven profiles', () => {
  const UV = 'Índice UV 7 · alto';
  const expected: Record<PorphyriaType, string> = {
    PCT: UV,
    CEP: UV,
    HEP: UV,
    VP: UV,
    HCP: UV,
    'cutaneous-general': UV,
    EPP: 'Luz de hoy',
    XLP: 'Luz de hoy',
    AIP: 'Tu registro está aquí cuando lo necesites.',
    ADP: 'Tu registro está aquí cuando lo necesites.',
    'hepatic-general': 'Tu registro está aquí cuando lo necesites.',
  };

  it.each(ALL_PROFILES)('%s', (type) => {
    const fact = todayFact(type, UV);
    expect(fact.text).toBe(expected[type]);
    expect(fact.opensLight).toBe(expected[type] !== 'Tu registro está aquí cuando lo necesites.');
  });

  it('without a reading of today, the light types say «Luz de hoy» without a number', () => {
    expect(todayFact('PCT', null)).toEqual({ text: 'Luz de hoy', opensLight: true });
  });
});
