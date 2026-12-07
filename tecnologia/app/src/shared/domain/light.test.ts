import { ALL_PROFILES } from './profile';
import { isLightType, roundToCell, showsUvIndex, uvLevel } from './light';

describe('UV scale', () => {
  it.each([
    [0, 'low'],
    [2, 'low'],
    [3, 'moderate'],
    [5, 'moderate'],
    [6, 'high'],
    [11, 'high'],
  ])('%s is %s', (index, level) => {
    expect(uvLevel(index)).toBe(level);
  });
});

describe('cell rounding', () => {
  it('two nearby points in Lima fall in the same cell', () => {
    expect(roundToCell(-12.12, -77.03)).toEqual({ lat: -12.1, lon: -77 });
    expect(roundToCell(-12.08, -77.01)).toEqual({ lat: -12.1, lon: -77 });
  });

  it('leaves no -0', () => {
    expect(Object.is(roundToCell(-0.04, 0).lat, 0)).toBe(true);
  });
});

describe('who sees the light', () => {
  it('only the light-sensitive types, and the UV index except for EPP and XLP', () => {
    const light = ALL_PROFILES.filter(isLightType);
    expect(light).toEqual(['VP', 'HCP', 'PCT', 'CEP', 'HEP', 'EPP', 'XLP', 'cutaneous-general']);
    expect(ALL_PROFILES.filter(showsUvIndex)).toEqual(['VP', 'HCP', 'PCT', 'CEP', 'HEP', 'cutaneous-general']);
  });
});
