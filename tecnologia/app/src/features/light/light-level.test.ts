import type { LightReading } from '@/shared/domain/light';
import { dayFraction, hourLevels, isTodays, lightFact, lightTitle, peakText, placeText, updatedText } from './light-level';

const reading = (over: Partial<LightReading> = {}): LightReading => ({
  cell: { lat: -12.1, lon: -77 },
  date: '2026-12-04',
  timezone: 'America/Lima',
  uvMax: 7,
  level: 'high',
  hourly: [],
  peak: { level: 'high', from: '10:00', to: '15:00' },
  source: 'Open-Meteo',
  fetchedAt: new Date(2026, 11, 4, 9, 12).toISOString(),
  ...over,
});

describe('light texts', () => {
  it('title, fact and stretch of a high day', () => {
    expect(lightTitle(reading())).toBe('Índice UV 7 · Alto hoy');
    expect(lightFact(reading())).toBe('Índice UV 7 · alto');
    expect(peakText(reading())).toBe('Alto de 10:00 a 15:00');
  });

  it('a low day is low all day', () => {
    const low = reading({ uvMax: 2, level: 'low', peak: { level: 'low', from: '07:00', to: '17:00' } });
    expect(lightTitle(low)).toBe('Índice UV 2 · Bajo hoy');
    expect(peakText(low)).toBe('Bajo todo el día');
  });

  it('a moderate stretch', () => {
    expect(peakText(reading({ peak: { level: 'moderate', from: '11:00', to: '14:00' } }))).toBe('Moderado de 11:00 a 14:00');
  });

  it('hours without sun have no level', () => {
    expect(hourLevels([0, 0.4, 3.2, 6.1])).toEqual(['none', 'low', 'moderate', 'high']);
  });

  it('a reading is today’s only on its own date', () => {
    expect(isTodays(reading(), new Date(2026, 11, 4, 20))).toBe(true);
    expect(isTodays(reading(), new Date(2026, 11, 5, 8))).toBe(false);
  });

  it('says when it was updated, in 24 h', () => {
    const at = reading().fetchedAt;
    expect(updatedText(at, new Date(2026, 11, 4, 15))).toBe('Actualizado hoy, 9:12');
    expect(updatedText(at, new Date(2026, 11, 5, 8))).toBe('Actualizado ayer, 9:12');
    expect(updatedText(at, new Date(2026, 11, 7, 8))).toBe('Actualizado el 4 de diciembre, 9:12');
    expect(updatedText(new Date(2026, 11, 4, 15, 0).toISOString(), new Date(2026, 11, 4, 16))).toBe('Actualizado hoy, 15:00');
  });

  it('places the now mark and names the place', () => {
    expect(dayFraction(new Date(2026, 11, 4, 12, 0))).toBe(0.5);
    expect(placeText('Lima')).toBe('Cerca de Lima');
    expect(placeText(null)).toBe('Tu zona');
  });
});
