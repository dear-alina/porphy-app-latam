import { cellKey, InvalidCellError, parseCell, roundToCell } from './cell';

describe('light cell', () => {
  it('two nearby points in Lima fall in the same cell', () => {
    const a = parseCell('-12.12', '-77.03');
    const b = parseCell('-12.08', '-77.01');
    expect(a).toEqual({ lat: -12.1, lon: -77 });
    expect(b).toEqual(a);
    expect(cellKey(a)).toBe('-12.1,-77.0');
  });

  it('leaves no -0 when rounding near the equator', () => {
    expect(Object.is(roundToCell(-0.04, 0.02).lat, 0)).toBe(true);
  });

  it.each([
    ['120', '-77', /lat/],
    ['-91', '-77', /lat/],
    ['-12', '181', /lon/],
    ['abc', '-77', /lat/],
    [undefined, '-77', /Falta «lat»/],
    ['-12', '', /Falta «lon»/],
  ])('rejects lat=%s lon=%s', (lat, lon, message) => {
    expect(() => parseCell(lat, lon)).toThrow(InvalidCellError);
    expect(() => parseCell(lat, lon)).toThrow(message);
  });

  it('accepts the limits', () => {
    expect(parseCell('90', '-180')).toEqual({ lat: 90, lon: -180 });
  });
});
