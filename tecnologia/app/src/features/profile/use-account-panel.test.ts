import { activeText } from './use-account-panel';

describe('activeText', () => {
  const now = new Date(2026, 11, 4, 10, 0).getTime();
  it('«Activo ahora» within five minutes', () => {
    expect(activeText(now - 2 * 60 * 1000, now)).toBe('Activo ahora');
  });
  it('the day without the year in the same year, with it otherwise', () => {
    expect(activeText(new Date(2026, 7, 30, 9).getTime(), now)).toBe('Activo por última vez el 30 ago');
    expect(activeText(new Date(2025, 7, 30, 9).getTime(), now)).toBe('Activo por última vez el 30 ago 2025');
  });
});
