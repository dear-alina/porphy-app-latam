import { asksStillTaking, nextDose, nextReminder, slotsOn } from './schedule';
import { doseText, momentText, scheduleText, treatmentLine, whenText, type Dose, type Schedule, type Treatment } from './treatment';

const treatment = (schedule: Schedule, over: Partial<Treatment> = {}): Treatment => ({
  id: 'tx-1',
  name: 'Givlaari',
  kind: 'medicine',
  dose: null,
  route: null,
  schedule,
  forCondition: null,
  status: 'active',
  startedOn: '2026-12-01',
  stoppedOn: null,
  remind: true,
  instructions: '',
  askedStillTakingAt: null,
  createdAt: new Date(2026, 11, 1, 9).getTime(),
  ...over,
});
const times = (t: Treatment, date: string) => slotsOn(t, date).map((s) => s.time);
const taken = (date: string, time = '09:00'): Dose => ({ id: `${date}_0900`, date, time, slot: time, answer: 'yes' });

describe('the doses of a day and the next one, for the six schedules', () => {
  it('«Varias veces al día»: every time, every day from its start', () => {
    const t = treatment({ mode: 'times', times: ['21:00', '09:00'] });
    expect(times(t, '2026-12-04')).toEqual(['09:00', '21:00']);
    expect(times(t, '2026-11-30')).toEqual([]);
    expect(nextDose(t, { date: '2026-12-04', time: '10:00' })).toEqual({ date: '2026-12-04', time: '21:00' });
    expect(nextDose(t, { date: '2026-12-04', time: '21:00' })).toEqual({ date: '2026-12-05', time: '09:00' });
  });

  it('«Cada… 1 mes» is counted from the last time', () => {
    const t = treatment({ mode: 'every', every: 1, unit: 'months', lastTime: '2026-12-09T09:00' });
    expect(times(t, '2026-12-09')).toEqual([]);
    expect(times(t, '2027-01-09')).toEqual(['09:00']);
    expect(nextDose(t, { date: '2026-12-14', time: '08:00' })).toEqual({ date: '2027-01-09', time: '09:00' });
  });

  it('«Cada… 1 mes» from the 31st falls on the last day of a shorter month, and goes back to the 31st', () => {
    const t = treatment({ mode: 'every', every: 1, unit: 'months', lastTime: '2027-01-31T09:00' });
    expect(times(t, '2027-02-28')).toEqual(['09:00']);
    expect(times(t, '2027-03-31')).toEqual(['09:00']);
    expect(times(t, '2027-03-28')).toEqual([]);
  });

  it('«Cada… 2 semanas»', () => {
    const t = treatment({ mode: 'every', every: 2, unit: 'weeks', lastTime: '2026-12-01T08:30' });
    expect(times(t, '2026-12-08')).toEqual([]);
    expect(times(t, '2026-12-15')).toEqual(['08:30']);
  });

  it('«Ciertos días»: Monday and Thursday', () => {
    const t = treatment({ mode: 'days', weekdays: [1, 4], times: ['09:00'] });
    expect(times(t, '2026-12-10')).toEqual(['09:00']); // a Thursday
    expect(times(t, '2026-12-11')).toEqual([]);
    expect(nextDose(t, { date: '2026-12-10', time: '09:00' })).toEqual({ date: '2026-12-14', time: '09:00' });
  });

  it('«Por unos días» ends on its last day', () => {
    const t = treatment({ mode: 'course', from: '2026-12-03', to: '2026-12-05', times: ['08:00'] });
    expect(times(t, '2026-12-02')).toEqual([]);
    expect(times(t, '2026-12-05')).toEqual(['08:00']);
    expect(nextDose(t, { date: '2026-12-05', time: '08:00' })).toBeNull();
  });

  it.each<Schedule>([{ mode: 'as-needed' }, { mode: 'ongoing' }])('%s has no planned doses', (schedule) => {
    const t = treatment(schedule);
    expect(times(t, '2026-12-04')).toEqual([]);
    expect(nextDose(t, { date: '2026-12-04', time: '08:00' })).toBeNull();
  });

  it('a stopped one, or one still being talked about, has none', () => {
    expect(times(treatment({ mode: 'times', times: ['09:00'] }, { status: 'stopped' }), '2026-12-04')).toEqual([]);
    expect(times(treatment({ mode: 'times', times: ['09:00'] }, { status: 'considering' }), '2026-12-04')).toEqual([]);
  });
});

it('the next reminder is the first of those with «Recordarme» on', () => {
  const off = treatment({ mode: 'times', times: ['10:00'] }, { id: 'a', remind: false });
  const late = treatment({ mode: 'times', times: ['21:00'] }, { id: 'b' });
  const soon = treatment({ mode: 'times', times: ['12:00'] }, { id: 'c' });
  expect(nextReminder([off, late, soon], { date: '2026-12-04', time: '09:00' })?.treatment.id).toBe('c');
  expect(nextReminder([off], { date: '2026-12-04', time: '09:00' })).toBeNull();
});

describe('«¿Lo sigues tomando?»', () => {
  const t = treatment({ mode: 'as-needed' }, { startedOn: '2020-01-01' });
  it('after 30 days without a dose', () => {
    expect(asksStillTaking(t, [taken('2026-12-10')], '2027-01-08')).toBe(false);
    expect(asksStillTaking(t, [taken('2026-12-10')], '2027-01-10')).toBe(true);
  });
  it('without any dose, it counts from the day it was added, not from «Empecé el»', () => {
    expect(asksStillTaking(t, [], '2026-12-30')).toBe(false);
    expect(asksStillTaking(t, [], '2027-01-01')).toBe(true);
  });
  it('only once, and never for a «Continuo» or a stopped one', () => {
    expect(asksStillTaking({ ...t, askedStillTakingAt: 1 }, [], '2027-03-01')).toBe(false);
    expect(asksStillTaking({ ...t, schedule: { mode: 'ongoing' } }, [], '2027-03-01')).toBe(false);
    expect(asksStillTaking({ ...t, status: 'stopped' }, [], '2027-03-01')).toBe(false);
  });
});

describe('texts', () => {
  it('the schedule', () => {
    expect(scheduleText({ mode: 'times', times: ['09:00'] })).toBe('Todos los días');
    expect(scheduleText({ mode: 'times', times: ['08:00', '14:00', '20:00'] })).toBe('3 veces al día');
    expect(scheduleText({ mode: 'every', every: 1, unit: 'months', lastTime: '2026-12-09T09:00' })).toBe('Cada mes');
    expect(scheduleText({ mode: 'every', every: 3, unit: 'weeks', lastTime: '2026-12-09T09:00' })).toBe('Cada 3 semanas');
    expect(scheduleText({ mode: 'days', weekdays: [0, 4, 1], times: ['09:00'] })).toBe('Los lunes, jueves y domingos');
    expect(scheduleText({ mode: 'as-needed' })).toBe('Según necesidad');
  });
  it('the line of the card', () => {
    expect(treatmentLine({ kind: 'medicine', schedule: { mode: 'every', every: 1, unit: 'months', lastTime: '2026-12-09T09:00' }, route: 'subcutaneous' })).toBe('Medicamento · Cada mes · bajo la piel');
    expect(treatmentLine({ kind: 'procedure', schedule: { mode: 'as-needed' }, route: null })).toBe('Procedimiento · Según necesidad');
  });
  it('the dose', () => {
    expect(doseText({ amount: 2.5, unit: 'mg_per_kg' })).toBe('2,5 mg/kg');
    expect(doseText({ amount: 2, unit: 'tablet' })).toBe('2 tabletas');
    expect(doseText({ amount: 1, unit: 'capsule' })).toBe('1 cápsula');
    expect(doseText(null)).toBeNull();
  });
  it('the moments', () => {
    expect(momentText('2026-12-14', '08:10', '2026-12-14')).toBe('Hoy · 8:10 a. m.');
    expect(momentText('2027-01-09', '09:00', '2026-12-14')).toBe('9 ene · 9:00 a. m.');
    expect(whenText('2026-12-18', '2026-12-16')).toBe('el viernes');
    expect(whenText('2027-01-09', '2026-12-16')).toBe('el 9 de enero');
    expect(whenText('2026-12-16', '2026-12-16')).toBe('hoy');
  });
});
