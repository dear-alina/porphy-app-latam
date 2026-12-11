import { FIELD_RULES, cleanWeight, counterText } from './limits';

const clean = (kind: keyof typeof FIELD_RULES, t: string) => FIELD_RULES[kind].clean(t);

describe('one rule per kind of field (decision 20)', () => {
  it('a person name takes letters, accents, spaces, apostrophes and hyphens; no digits, no double spaces', () => {
    expect(clean('personName', 'Ma4ría')).toBe('María');
    expect(clean('personName', "María  José D'Alessandro-Ñañez")).toBe("María José D'Alessandro-Ñañez");
    expect(clean('personName', ' -Ana')).toBe('Ana');
    expect(clean('personName', 'Dra. Rojas')).toBe('Dra. Rojas');
    expect(clean('personName', 'Ana 😊')).toBe('Ana ');
    expect(clean('personName', 'a'.repeat(50))).toHaveLength(40);
  });

  it('a short name takes letters, digits and - ( ) / , . but no emojis', () => {
    expect(clean('shortName', 'Diabetes tipo 2 (leve) 💉')).toBe('Diabetes tipo 2 (leve) ');
    expect(clean('shortName', 'x'.repeat(60))).toHaveLength(40);
    expect(clean('surgeryName', 'x'.repeat(80))).toHaveLength(60);
    expect(clean('word', 'x'.repeat(40))).toHaveLength(30);
  });

  it('an email has no spaces and is lowercase', () => {
    expect(clean('email', ' Ana@Correo.COM ')).toBe('ana@correo.com');
  });

  it('the note is free, emojis too, without two empty lines in a row', () => {
    expect(clean('note', 'Mejor hoy 😊\n\n\n\nfin')).toBe('Mejor hoy 😊\n\nfin');
    expect(clean('note', 'x'.repeat(600))).toHaveLength(500);
  });

  it('numbers: year 4 digits, height 3, minutes up to 720', () => {
    expect(clean('year', '2a015x')).toBe('2015');
    expect(clean('height', '1650')).toBe('165');
    expect(clean('minutes', '999')).toBe('720');
    expect(clean('minutes', '45')).toBe('45');
  });

  it('the weight: 3 whole digits, one comma and 2 decimals; a point becomes a comma', () => {
    expect(cleanWeight('72.456')).toBe('72,45');
    expect(cleanWeight('1234')).toBe('123');
    expect(cleanWeight('72,5,3')).toBe('72,53');
    expect(cleanWeight('72,')).toBe('72,');
    expect(FIELD_RULES.weight.max).toBe(6);
  });

  it('the counter: always in the note, near the limit elsewhere, never on numbers', () => {
    expect(counterText('note', 'abc')).toBe('3/500');
    expect(counterText('shortName', 'abc')).toBeNull();
    expect(counterText('shortName', 'x'.repeat(35))).toBe('35/40');
    expect(counterText('year', '2015')).toBeNull();
  });
});
