import { ALL_PROFILES, type PorphyriaType } from '@/shared/domain/profile';
import { todayLabel } from '@/shared/domain/date-label';
import { greeting } from './greeting';
import { crisisText, poseOf, sceneAt, stageOf } from './stage';
import { todayFact, type TreatmentFact } from './today-fact';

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

const UV = { text: 'Índice UV 7 · alto', detail: 'Lima · 9:12', low: false };
const NONE: TreatmentFact = { status: 'none' };
const NEXT: TreatmentFact = { status: 'next', text: 'Givlaari el viernes' };

describe('the «Hoy» fact for the eleven profiles', () => {
  const ADD = 'Añade un tratamiento';
  const expected: Record<PorphyriaType, string> = {
    PCT: UV.text,
    CEP: UV.text,
    HEP: UV.text,
    VP: UV.text,
    HCP: UV.text,
    'cutaneous-general': UV.text,
    EPP: 'Luz de hoy',
    XLP: 'Luz de hoy',
    AIP: ADD,
    ADP: ADD,
    'hepatic-general': ADD,
  };

  it.each(ALL_PROFILES)('%s', (type) => {
    const fact = todayFact(type, UV, NONE)!;
    expect(fact.text).toBe(expected[type]);
    expect(fact.opens).toBe(expected[type] === ADD ? 'care' : 'light');
    expect(fact.label).toBe(expected[type] === ADD ? 'Próximo' : 'Hoy');
  });

  it('without a reading of today, the light types say «Luz de hoy» without a number', () => {
    expect(todayFact('PCT', null, NONE)).toMatchObject({ text: 'Luz de hoy', detail: null, opens: 'light' });
  });

  it('VP and HCP show the treatment only when today’s light is low', () => {
    expect(todayFact('VP', UV, NEXT)?.text).toBe(UV.text);
    expect(todayFact('VP', { ...UV, low: true }, NEXT)).toMatchObject({ label: 'Próximo', text: 'Givlaari el viernes', opens: 'care' });
    expect(todayFact('VP', { ...UV, low: true }, NONE)?.text).toBe(UV.text);
    expect(todayFact('PCT', { ...UV, low: true }, NEXT)?.text).toBe(UV.text);
  });

  it('the day of the dose asks for it', () => {
    expect(todayFact('AIP', null, { status: 'today', text: 'Givlaari hoy' })).toMatchObject({ text: 'Givlaari hoy', asksDose: true });
  });
});

describe('Porphy’s stage', () => {
  const at = (hour: number, minutes = 0) => new Date(2026, 11, 4, hour, minutes);
  const log = { logged: true, withoutSymptoms: false, symptoms: ['Dolor abdominal 7', 'Cansancio'], count: 13, canUndo: false };

  it('is day from 6:00 to 17:59, and night in the app’s dark mode', () => {
    expect(sceneAt(at(5, 59), false)).toBe('night');
    expect(sceneAt(at(6), false)).toBe('day');
    expect(sceneAt(at(17, 59), false)).toBe('day');
    expect(sceneAt(at(18), false)).toBe('night');
    expect(sceneAt(at(12), true)).toBe('night');
  });

  it('the three poses', () => {
    expect(poseOf('day', { logged: false, withoutSymptoms: false })).toBe('point');
    expect(poseOf('night', { logged: false, withoutSymptoms: false })).toBe('curious');
    expect(poseOf('day', { logged: true, withoutSymptoms: false })).toBe('curious');
    expect(poseOf('night', { logged: true, withoutSymptoms: true })).toBe('hug');
  });

  it('without a log it asks, and does not count', () => {
    expect(stageOf({ ...log, logged: false })).toEqual({
      title: '¿Registramos tu día?',
      summary: null,
      count: null,
      main: { label: 'Registrar', action: 'log' },
      quiet: { label: 'Sin síntomas', action: 'no-symptoms' },
    });
  });

  it('logged with symptoms', () => {
    expect(stageOf(log)).toMatchObject({ summary: 'Dolor abdominal 7, Cansancio', count: '13 días registrados', main: { label: 'Editar el registro de hoy' }, quiet: null });
  });

  it('logged without symptoms, «Deshacer» only right after', () => {
    const clear = { ...log, withoutSymptoms: true, symptoms: [], count: 1 };
    expect(stageOf(clear)).toMatchObject({ summary: 'Sin síntomas', count: '1 día registrado', main: { label: 'Añadir síntomas' }, quiet: null });
    expect(stageOf({ ...clear, canUndo: true }).quiet).toEqual({ label: 'Deshacer', action: 'undo' });
  });
});

describe('the emergency card’s row goes up', () => {
  const pain = new Set(['abdominal-pain']);
  const day = { erVisit: false, hospitalStay: false, values: {} as Record<string, number> };
  it.each([
    [null, null],
    [{ ...day, values: { 'abdominal-pain': 5 } }, null],
    [{ ...day, values: { fatigue: 9 } }, null],
    [{ ...day, values: { 'abdominal-pain': 7 } }, 'Registraste dolor 7 de 10 hoy.'],
    [{ ...day, erVisit: true }, 'Registraste emergencia hoy.'],
    [{ ...day, erVisit: true, hospitalStay: true }, 'Registraste hospital hoy.'],
  ])('%j → %s', (d, text) => expect(crisisText(d, pain)).toBe(text));
});
