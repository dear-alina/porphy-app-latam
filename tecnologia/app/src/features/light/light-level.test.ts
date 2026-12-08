import type { LightReading } from '@/shared/domain/light';
import {
  agoText,
  dayFraction,
  hourAt,
  hourDetail,
  hourLevels,
  isTodays,
  levelInfo,
  levelRanges,
  lightFact,
  peakHour,
  placeText,
  rangesText,
  refreshWaitMinutes,
  summaryLine,
  updatedText,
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

describe('main block', () => {
  it('a high day: the fact, the hour of the maximum and the high stretch', () => {
    expect(lightFact(reading())).toBe('Índice UV 7 · alto');
    expect(peakHour(HIGH)).toBe(12);
    expect(summaryLine(reading())).toBe('Más alto a las 12:00 · alto de 10:00 a 15:00');
  });

  it('a low day is low all day', () => {
    expect(summaryLine(lowDay)).toBe('Bajo todo el día');
  });

  it('a moderate day names its stretch', () => {
    const moderate = reading({ uvMax: 4, level: 'moderate', hourly: HIGH.map((v) => Math.min(v, 4.2)) });
    expect(summaryLine(moderate)).toBe('Más alto a las 9:00 · moderado de 9:00 a 17:00');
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
    expect(rangesText(levelRanges(HIGH, 'low'))).toBe('Antes de las 9:00 y desde las 17:00.');
  });

  it('Moderado: its scale and its hours', () => {
    expect(levelInfo(reading(), 'moderate')).toEqual({ title: 'Moderado: de 3 a 5', body: 'De 9:00 a 10:00 y de 15:00 a 17:00.', extra: null });
  });

  it('Alto: its hours and the maximum with a clear sky', () => {
    expect(levelInfo(reading(), 'high')).toEqual({ title: 'Alto: 6 o más', body: 'De 10:00 a 15:00.', extra: 'Máximo 7 a las 12:00; con cielo despejado, 8.' });
  });

  it('Alto without the hourly detail leaves out the clear sky', () => {
    expect(levelInfo(reading({ hourlyClearSky: undefined }), 'high').extra).toBe('Máximo 7 a las 12:00.');
  });

  it('Bajo adds that a low index is not the same as not reacting', () => {
    expect(levelInfo(lowDay, 'low')).toEqual({ title: 'Bajo: de 0 a 2', body: 'Todo el día.', extra: 'Un índice UV bajo no es lo mismo que no reaccionar.' });
  });

  it('a level that did not happen today', () => {
    expect(levelInfo(lowDay, 'high')).toEqual({ title: 'Alto: 6 o más', body: 'Hoy no llegó a este nivel.', extra: null });
  });
});

describe('hour detail', () => {
  it('noon: high, 7, 8 with a clear sky, 35 % clouds and the clouds note', () => {
    expect(hourDetail(reading(), 12, 11)).toEqual({
      label: '12:00',
      level: 'high',
      levelText: 'Alto',
      uv: 7,
      extra: { clearSky: '8', clouds: '35 %', temperature: '25,4 °C', note: 'Las nubes lo bajaron 1 punto.' },
    });
  });

  it('the current hour says «ahora»', () => {
    expect(hourDetail(reading(), 11, 11).label).toBe('11:00 · ahora');
  });

  it('several points and almost no change', () => {
    expect(hourDetail(reading(), 14, 11).extra?.note).toBe('Las nubes lo bajaron 1 punto.');
    expect(hourDetail(reading({ hourlyClearSky: HIGH.map((v, h) => (h === 13 ? 9.4 : v)) }), 13, 11).extra?.note).toBe('Las nubes lo bajaron 2 puntos.');
    expect(hourDetail(reading(), 8, 11).extra?.note).toBe('Las nubes casi no lo cambian.');
  });

  it('at night: «De noche», 0 and its note, never «safe»', () => {
    const detail = hourDetail(reading(), 22, 11);
    expect(detail).toMatchObject({ level: 'night', levelText: 'De noche', uv: 0 });
    expect(detail.extra?.note).toBe('De noche el índice UV es 0.');
    expect(JSON.stringify(detail)).not.toMatch(/segur/i);
  });

  it('a reading saved before the detail shows the index alone', () => {
    const earlier = reading({ hourlyClearSky: undefined, hourlyCloudCover: undefined, hourlyTemperature: undefined, hourlyIsDay: undefined });
    expect(hourDetail(earlier, 12, 11)).toMatchObject({ level: 'high', uv: 7, extra: null });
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
    expect(agoText(fetchedAt, new Date(2026, 11, 4, 11, 0))).toBe('Actualizado hoy, 9:00');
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

  it('says when it was updated, in 24 h', () => {
    const fetched = reading().fetchedAt;
    expect(updatedText(fetched, new Date(2026, 11, 4, 15))).toBe('Actualizado hoy, 9:12');
    expect(updatedText(fetched, new Date(2026, 11, 5, 8))).toBe('Actualizado ayer, 9:12');
    expect(updatedText(fetched, new Date(2026, 11, 7, 8))).toBe('Actualizado el 4 de diciembre, 9:12');
  });

  it('places the now mark and names the place', () => {
    expect(dayFraction(new Date(2026, 11, 4, 12, 0))).toBe(0.5);
    expect(placeText('Lima')).toBe('cerca de Lima');
    expect(placeText(null)).toBe('tu zona');
  });
});
