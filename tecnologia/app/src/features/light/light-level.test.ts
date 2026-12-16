import type { LightReading } from '@/shared/domain/light';
import {
  agoText,
  dayFraction,
  dayRanges,
  footText,
  heroLine,
  hourAt,
  hourDetail,
  hourLevels,
  hourText,
  isTodays,
  levelRanges,
  levelRows,
  lightFact,
  peakHour,
  placeText,
  rangesText,
  refreshWaitMinutes,
  updatedText,
  waitText,
} from './light-level';

// A summer day in Lima: maximum 7 at 12:00 (8 with a clear sky, 35 % clouds), high from 10:00 to 15:00,
// moderate from 9:00 to 10:00 and from 15:00 to 17:00, daylight from 6:00 to 18:00.
const HIGH = [0, 0, 0, 0, 0, 0, 0, 0.4, 1.8, 4.6, 6.2, 6.8, 7.1, 6.9, 6.1, 4.5, 3.4, 1.7, 0.5, 0, 0, 0, 0, 0];
const CLEAR = [0, 0, 0, 0, 0, 0, 0, 0.5, 2.2, 5.3, 7, 7.9, 8.3, 8, 7, 5.2, 3.8, 1.9, 0.6, 0, 0, 0, 0, 0];
const CLOUDS = [90, 90, 92, 95, 95, 93, 90, 85, 78, 65, 50, 40, 35, 35, 38, 45, 55, 62, 70, 78, 82, 85, 88, 90];
const TEMPERATURE = [19, 19, 18.6, 18.4, 18.2, 18.1, 18.4, 19.2, 20.5, 22, 23.4, 24.6, 25.4, 25.8, 25.7, 25.2, 24.3, 23.1, 21.9, 21, 20.4, 20, 19.7, 19.4];
const LOW = [0, 0, 0, 0, 0, 0, 0, 0.1, 0.4, 0.9, 1.4, 1.8, 2.1, 1.9, 1.5, 1.1, 0.6, 0.2, 0, 0, 0, 0, 0, 0];

const reading = (over: Partial<LightReading> = {}): LightReading => ({
  cell: { lat: -12.1, lon: -77 },
  date: '2026-12-04',
  timezone: 'America/Lima',
  uvMax: 7,
  level: 'high',
  hourly: HIGH,
  hourlyClearSky: CLEAR,
  hourlyCloudCover: CLOUDS,
  hourlyTemperature: TEMPERATURE,
  hourlyIsDay: HIGH.map((_, h) => h >= 6 && h <= 18),
  peak: { level: 'high', from: '10:00', to: '15:00' },
  source: 'Open-Meteo',
  fetchedAt: new Date(2026, 11, 4, 9, 12).toISOString(),
  ...over,
});
const lowDay = reading({ uvMax: 2, level: 'low', hourly: LOW, hourlyClearSky: LOW, peak: { level: 'low', from: '00:00', to: '24:00' } });

describe('hours', () => {
  it('with a. m. and p. m., noon by its name and midnight as 12 a. m.', () => {
    expect([0, 9, 10, 12, 13, 16, 23, 24].map(hourText)).toEqual([
      '12 a. m.',
      '9 a. m.',
      '10 a. m.',
      '12 del mediodía',
      '1 p. m.',
      '4 p. m.',
      '11 p. m.',
      '12 a. m.',
    ]);
  });

  it('a stretch in one half of the day names the half once', () => {
    expect(rangesText([[9, 10], [15, 17]])).toBe('de 9 a 10 a. m. y de 3 a 5 p. m.');
    expect(rangesText([[10, 15]])).toBe('de 10 a. m. a 3 p. m.');
    expect(rangesText([])).toBe('Hoy no llega a este nivel');
  });
});

describe('main block', () => {
  it('a high day: the fact, the high stretch and the peak at noon', () => {
    expect(lightFact(reading())).toBe('Índice UV 7 · alto');
    expect(peakHour(HIGH)).toBe(12);
    expect(heroLine(reading())).toBe('Alto de 10 a. m. a 3 p. m. · pico al mediodía');
  });

  it('a low day is low through the daylight, with its peak', () => {
    expect(heroLine(lowDay)).toBe('Bajo de 6 a. m. a 7 p. m. · pico al mediodía');
    const at1pm = reading({ uvMax: 2, level: 'low', hourly: LOW.map((v, h) => (h === 13 ? 2.4 : v)) });
    expect(heroLine(at1pm)).toBe('Bajo de 6 a. m. a 7 p. m. · pico a la 1 p. m.');
  });

  it('hours without sun have no level', () => {
    expect(hourLevels([0, 0.4, 3.2, 6.1])).toEqual(['none', 'low', 'moderate', 'high']);
  });
});

describe('today’s levels', () => {
  it('the stretches of each level, with the night as low', () => {
    expect(levelRanges(HIGH, 'high')).toEqual([[10, 15]]);
    expect(levelRanges(HIGH, 'moderate')).toEqual([
      [9, 10],
      [15, 17],
    ]);
    expect(dayRanges(HIGH, 'low')).toEqual([
      [6, 9],
      [17, 19],
    ]);
  });

  it('one exact row per level and the night; the current one is marked', () => {
    expect(levelRows(reading(), 'high')).toEqual([
      { level: 'high', title: 'Índice UV Alto (6 o más):', hours: 'de 10 a. m. a 3 p. m.', now: true },
      { level: 'moderate', title: 'Índice UV Moderado (3 a 5):', hours: 'de 9 a 10 a. m. y de 3 a 5 p. m.', now: false },
      { level: 'low', title: 'Índice UV Bajo (0 a 2):', hours: 'de 6 a 9 a. m. y de 5 a 7 p. m.', now: false },
      { level: 'night', title: 'De noche (0):', hours: 'de 7 p. m. a 6 a. m.', now: false },
    ]);
  });

  it('a level that does not happen today', () => {
    expect(levelRows(lowDay, 'low')[0]).toEqual({ level: 'high', title: 'Índice UV Alto (6 o más):', hours: 'Hoy no llega a este nivel', now: false });
  });
});

describe('hour detail', () => {
  it('noon: high, 7, and what the clouds did', () => {
    expect(hourDetail(reading(), 12, 11)).toEqual({ label: '12 del mediodía', level: 'high', levelText: 'Alto', uv: 7, cloudLine: 'Nubes 35 % · sin nubes sería 8' });
  });

  it('the current hour says «ahora»', () => {
    expect(hourDetail(reading(), 11, 11).label).toBe('11 a. m. · ahora');
  });

  it('clouds that almost do not change it', () => {
    expect(hourDetail(reading(), 8, 11).cloudLine).toBe('Nubes 78 % · casi no cambian el índice');
  });

  it('at night: «De noche», 0 and its line, never «safe»', () => {
    const detail = hourDetail(reading(), 22, 11);
    expect(detail).toEqual({ label: '10 p. m.', level: 'night', levelText: 'De noche', uv: 0, cloudLine: 'De noche el índice UV es 0.' });
    expect(JSON.stringify(detail)).not.toMatch(/segur/i);
  });

  it('a reading saved before the detail shows the index alone', () => {
    const earlier = reading({ hourlyClearSky: undefined, hourlyCloudCover: undefined, hourlyTemperature: undefined, hourlyIsDay: undefined });
    expect(hourDetail(earlier, 12, 11)).toMatchObject({ level: 'high', uv: 7, cloudLine: null });
    expect(hourDetail(earlier, 2, 11).level).toBe('night');
  });

  it('the hour under the finger', () => {
    expect(hourAt(0, 240)).toBe(0);
    expect(hourAt(125, 240)).toBe(12);
    expect(hourAt(300, 240)).toBe(23);
    expect(hourAt(-5, 240)).toBe(0);
  });
});

describe('time of the data', () => {
  const fetchedAt = new Date(2026, 11, 4, 9, 0).toISOString();
  const at = (minutes: number) => new Date(2026, 11, 4, 9, minutes);

  it('says how long ago, then the hour', () => {
    expect(agoText(fetchedAt, at(0))).toBe('Actualizado hace un momento');
    expect(agoText(fetchedAt, at(18))).toBe('Actualizado hace 18 min');
    expect(agoText(fetchedAt, new Date(2026, 11, 4, 11, 0))).toBe('Actualizado hoy, 9:00 a. m.');
  });

  it('the foot says the source and how long ago', () => {
    expect(footText(fetchedAt, at(18))).toBe('Fuente: Open-Meteo · actualizado hace 18 min');
    expect(footText(fetchedAt, at(0))).toBe('Fuente: Open-Meteo · actualizado hace un momento');
    expect(waitText(11)).toBe('Podrás actualizar en 11 min');
  });

  it('«Actualizar» waits 15 minutes from the data', () => {
    expect(refreshWaitMinutes(fetchedAt, at(0).getTime())).toBe(15);
    expect(refreshWaitMinutes(fetchedAt, at(4).getTime())).toBe(11);
    expect(refreshWaitMinutes(fetchedAt, at(15).getTime())).toBe(0);
    expect(refreshWaitMinutes(fetchedAt, at(18).getTime())).toBe(0);
  });

  it('a reading is today’s only on its own date', () => {
    expect(isTodays(reading(), new Date(2026, 11, 4, 20))).toBe(true);
    expect(isTodays(reading(), new Date(2026, 11, 5, 8))).toBe(false);
  });

  it('says when it was updated, with a. m. or p. m.', () => {
    const fetched = reading().fetchedAt;
    expect(updatedText(fetched, new Date(2026, 11, 4, 15))).toBe('Actualizado hoy, 9:12 a. m.');
    expect(updatedText(fetched, new Date(2026, 11, 5, 8))).toBe('Actualizado ayer, 9:12 a. m.');
    expect(updatedText(fetched, new Date(2026, 11, 7, 8))).toBe('Actualizado el 4 de diciembre, 9:12 a. m.');
  });

  it('places the now mark and names the place', () => {
    expect(dayFraction(new Date(2026, 11, 4, 12, 0))).toBe(0.5);
    expect(placeText('Lima')).toBe('cerca de Lima');
    expect(placeText(null)).toBe('tu zona');
  });
});
