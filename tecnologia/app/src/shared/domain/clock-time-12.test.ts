import { cleanTime12, clockLabel, from12, timeError12, to12 } from './clock-time';

it('shows the time with a. m. or p. m. (decision 21)', () => {
  expect(clockLabel('09:00')).toBe('9:00 a. m.');
  expect(clockLabel('21:00')).toBe('9:00 p. m.');
  expect(clockLabel('12:00')).toBe('12:00 p. m.'); // noon
  expect(clockLabel('00:15')).toBe('12:15 a. m.'); // midnight
  expect(to12('13:28')).toEqual({ time: '1:28', half: 'pm' });
});

it('types from 1 to 12 and hands back HH:mm', () => {
  expect(cleanTime12('900')).toBe('9:00');
  expect(cleanTime12('1130')).toBe('11:30');
  expect(cleanTime12('1300')).toBe('1:30'); // 13 is no hour here
  expect(from12('9:00', 'pm')).toBe('21:00');
  expect(from12('12:00', 'am')).toBe('00:00');
  expect(from12('12:30', 'pm')).toBe('12:30');
  expect(from12('9:0', 'am')).toBeNull();
  expect(timeError12('0:30')).toBe('Esa hora no existe.');
  expect(timeError12('9:3')).toBeNull();
});
