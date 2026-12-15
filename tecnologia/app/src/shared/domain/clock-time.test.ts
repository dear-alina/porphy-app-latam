import { cleanTime, parseTime, timeError } from './clock-time';

describe('a time typed with numbers', () => {
  it.each([
    ['9', '9'],
    ['90', '9:0'],
    ['900', '9:00'],
    ['0900', '09:00'],
    ['2130', '21:30'],
    ['21', '21'],
    ['1:30', '1:30'],
    ['25', '2:5'],
    ['abc', ''],
  ])('%s reads %s', (typed, shown) => expect(cleanTime(typed)).toBe(shown));

  it('is kept as HH:mm', () => {
    expect(parseTime('9:00')).toBe('09:00');
    expect(parseTime('21:30')).toBe('21:30');
    expect(parseTime('9')).toBeNull();
    expect(parseTime('9:75')).toBeNull();
    expect(timeError('9:75')).toBe('Esa hora no existe.');
    expect(timeError('9:7')).toBeNull();
  });
});
