import { DEFAULT_PREFS, MAX_PER_DAY, noticeText, planNotices, shownPlan, type PlanInput } from './plan';
import { alertSentence, dueAlerts, type LogAlert } from './log-alert';

const THURSDAY = new Date(2026, 11, 10, 7, 0);
const FRIDAY = '2026-12-11';
const plan = (over: Partial<PlanInput> = {}) => planNotices({ now: THURSDAY, prefs: DEFAULT_PREFS, doseTimes: () => [], questionDates: [], events: [], loggedToday: false, ...over });
const on = (date: string, list: ReturnType<typeof plan>) => list.filter((n) => n.date === date).map((n) => `${n.time} ${n.kind}`);

describe('the plan', () => {
  it('three doses on Friday leave the daily reminder out of that day', () => {
    const list = plan({ prefs: { ...DEFAULT_PREFS, daily: true }, doseTimes: (d) => (d === FRIDAY ? ['08:00', '21:00', '09:00'] : []) });
    expect(on(FRIDAY, list)).toEqual(['08:00 treatment', '09:00 treatment', '21:00 treatment']);
    expect(on('2026-12-12', list)).toEqual(['20:00 daily']);
    const friday = shownPlan(list, '2026-12-10').find((d) => d.date === FRIDAY)!;
    expect(friday).toMatchObject({ title: 'Mañana', items: [{ time: '8:00 a. m.', label: 'Tratamiento' }, { time: '9:00 a. m.' }, { time: '9:00 p. m.' }] });
  });

  it('by priority: treatment, event, the question and the daily one', () => {
    const all = { prefs: { ...DEFAULT_PREFS, daily: true }, questionDates: [FRIDAY], events: [{ eventId: 'e1', startsAt: new Date(2026, 11, 11, 18, 0).toISOString() }] };
    expect(on(FRIDAY, plan({ ...all, doseTimes: () => ['09:00'] }))).toEqual(['09:00 treatment', '10:00 still-taking', '17:00 event']);
    expect(on(FRIDAY, plan({ ...all, doseTimes: () => ['09:00', '21:00'] }))).toEqual(['09:00 treatment', '17:00 event', '21:00 treatment']);
    expect(on(FRIDAY, plan(all))).toEqual(['10:00 still-taking', '17:00 event', '20:00 daily']);
  });

  it('fourteen days ahead, seven shown, nothing in the past, and one notice for two treatments at once', () => {
    const list = plan({ doseTimes: () => ['06:00', '09:00', '09:00'] });
    expect(new Set(list.map((n) => n.date)).size).toBe(14);
    expect(on('2026-12-10', list)).toEqual(['09:00 treatment']);
    expect(on(FRIDAY, list)).toEqual(['06:00 treatment', '09:00 treatment']);
    expect(shownPlan(list, '2026-12-10')).toHaveLength(7);
    expect(Math.max(...[...new Set(list.map((n) => n.date))].map((d) => on(d, list).length))).toBeLessThanOrEqual(MAX_PER_DAY);
  });

  it('what is off does not come, and a day already logged is not asked', () => {
    const off = { treatments: false, stillTaking: false, daily: false, dailyTime: '20:00', events: false };
    expect(plan({ prefs: off, doseTimes: () => ['09:00'], questionDates: [FRIDAY], events: [{ eventId: 'e', startsAt: new Date(2026, 11, 11, 18).toISOString() }] })).toEqual([]);
    expect(on('2026-12-10', plan({ prefs: { ...off, daily: true }, loggedToday: true }))).toEqual([]);
  });

  it('the texts', () => {
    expect(noticeText.treatment('09:00')).toBe('Toca tu tratamiento de las 9:00 a. m.');
    expect(noticeText.treatment('01:30')).toBe('Toca tu tratamiento de la 1:30 a. m.');
    expect(noticeText['still-taking']()).toBe('¿Sigues con uno de tus tratamientos? Revísalo en Cuidados.');
    expect(noticeText.daily()).toBe('¿Registras tu día?');
    expect(noticeText.event()).toBe('Tu evento empieza en 1 hora.');
  });
});

describe('the notices about the log', () => {
  const alert: LogAlert = { id: 'a', fieldCode: 'abdominal-pain', label: 'Dolor abdominal', value: 5, days: 4, on: true, notifiedOn: null, createdAt: 1 };
  const days = (values: Record<string, number>) => Object.entries(values).map(([entryDate, v]) => ({ entryDate, values: { 'abdominal-pain': v } }));
  const three = { '2026-12-07': 6, '2026-12-08': 5, '2026-12-09': 7 };
  const texts = (a: LogAlert, values: Record<string, number>, today: string) => dueAlerts([a], days(values), today).map((d) => d.text);

  it('four days in a row, once per streak', () => {
    expect(alertSentence(alert)).toBe('Avísame si llevo 4 días con dolor abdominal 5 o más.');
    expect(texts(alert, three, '2026-12-10')).toEqual([]);
    expect(texts(alert, { ...three, '2026-12-10': 5 }, '2026-12-10')).toEqual(['Llevas 4 días con dolor abdominal 5 o más.']);
    const told = { ...alert, notifiedOn: '2026-12-10' };
    expect(texts(told, { ...three, '2026-12-10': 5, '2026-12-11': 6 }, '2026-12-11')).toEqual([]);
    // Cut on the 12th, and four more days: again.
    expect(texts(told, { ...three, '2026-12-10': 5, '2026-12-11': 6, '2026-12-12': 1, '2026-12-13': 8, '2026-12-14': 8, '2026-12-15': 8, '2026-12-16': 8 }, '2026-12-16')).toHaveLength(1);
  });

  it('not when it is off, nor with a day missing or lower', () => {
    const four = { ...three, '2026-12-10': 5 };
    expect(texts({ ...alert, on: false }, four, '2026-12-10')).toEqual([]);
    expect(texts(alert, { ...four, '2026-12-08': 4 }, '2026-12-10')).toEqual([]);
    expect(texts(alert, { '2026-12-06': 9, '2026-12-07': 6, '2026-12-09': 7, '2026-12-10': 5 }, '2026-12-10')).toEqual([]);
  });
});
