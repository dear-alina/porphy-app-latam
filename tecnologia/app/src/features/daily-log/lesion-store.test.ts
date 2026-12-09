import { createMemoryLocalDb } from '@/platform/local-db.memory';
import { SYNTHETIC_LOGS } from '@/platform/synthetic/content';
import { emptyDay, withLesionActivity, withMood, withSymptoms, withValue } from './daily-entry';
import { closedLesions, closedSpan, closedText, deleteText, lastTimeText, openLesionsOn, placeText, sinceText, statusOn, type Lesion } from './lesion';
import { createLesionStore } from './lesion-store';

const CEP = SYNTHETIC_LOGS.CEP.lesion!;
const EPP = SYNTHETIC_LOGS.EPP.lesion!;

function setup() {
  const db = createMemoryLocalDb();
  let t = 1000;
  const store = createLesionStore(db, 'p1', () => (t += 1));
  let latest: readonly Lesion[] = [];
  store.observe((list) => (latest = list), () => {});
  return { store, lesions: () => latest };
}

describe('skin lesions', () => {
  it('a new lesion is open from its day, with its place, start and photo', () => {
    const { store, lesions } = setup();
    const l = store.add({ startDate: '2026-12-01', place: 'hands', cause: 'sun', signs: ['new-blisters'], photos: [{ id: 'ph1', date: '2026-12-01' }] });
    expect(openLesionsOn(lesions(), '2026-11-30')).toEqual([]);
    expect(openLesionsOn(lesions(), '2026-12-04').map((x) => x.id)).toEqual([l.id]);
    expect(placeText(l)).toBe('Manos');
    expect(sinceText(l, '2026-12-04')).toBe('día 4 · desde 1 dic');
    expect(statusOn(l, '2026-12-01').label).toBe('Nueva');
    expect(statusOn(l, '2026-12-04').label).toBe('Actualizar');
    expect(placeText({ ...l, place: null })).toBe('Zona sin indicar');
  });

  it('a follow-up compares with last time, and the next day reads it', () => {
    const { store, lesions } = setup();
    const l = store.add({ startDate: '2026-12-01', place: 'hands', cause: 'sun', signs: ['new-blisters'], photos: [] });
    store.followUp(l, '2026-12-04', { signs: ['sores'], compared: 'worse' });
    const now = lesions()[0];
    expect(statusOn(now, '2026-12-04').label).toBe('Peor');
    expect(lastTimeText(now, '2026-12-04', CEP)).toBe('La última vez (1 dic): Ampollas nuevas');
    expect(lastTimeText(now, '2026-12-05', CEP)).toBe('La última vez (4 dic): Heridas abiertas');
    store.followUp(now, '2026-12-05', { signs: [], compared: null });
    expect(statusOn(lesions()[0], '2026-12-05').label).toBe('Actualizada');
  });

  it('closes after days, or with its hours on the first day', () => {
    const { store, lesions } = setup();
    const l = store.add({ startDate: '2026-11-30', place: null, cause: null, signs: [], photos: [] });
    expect(closedText(l, '2026-12-04', null, CEP)).toBe('Lesión cerrada · 5 días');
    store.close(l, '2026-12-04', null);
    expect(openLesionsOn(lesions(), '2026-12-04')).toEqual([]);
    expect(openLesionsOn(lesions(), '2026-12-02')).toHaveLength(1); // still open on the days before
    const r = store.add({ startDate: '2026-12-04', place: 'face', cause: 'window', signs: ['redness'], photos: [] });
    expect(closedText(r, '2026-12-04', '1-6', EPP)).toBe('Reacción de ardor cerrada · 1 a 6 horas');
  });

  it('delete hides it, «Deshacer» brings it back, and purge removes it', () => {
    const { store, lesions } = setup();
    const l = store.add({ startDate: '2026-12-02', place: 'hands', cause: null, signs: [], photos: [{ id: 'a', date: '2026-12-02' }, { id: 'b', date: '2026-12-03' }] });
    const followed = store.followUp(l, '2026-12-03', { signs: ['sores'], compared: 'same' });
    store.followUp(followed, '2026-12-04', { signs: [], compared: 'better' });
    expect(deleteText(lesions()[0])).toBe('Se borran sus 2 fotos y lo que anotaste en 3 días. Tus días registrados se quedan.');
    const gone = store.remove(lesions()[0]);
    expect(openLesionsOn(lesions(), '2026-12-04')).toEqual([]);
    store.restore(gone);
    expect(openLesionsOn(lesions(), '2026-12-04')).toHaveLength(1);
    store.purge(lesions()[0]);
    expect(lesions()).toEqual([]);
  });

  it('photos are added and removed by id', () => {
    const { store, lesions } = setup();
    const l = store.add({ startDate: '2026-12-04', place: null, cause: null, signs: [], photos: [] });
    store.removePhoto(store.addPhoto(l, { id: 'x', date: '2026-12-04' }), 'x');
    expect(lesions()[0].photos).toEqual([]);
  });

  it('a lesion counts the day as logged without changing the rest', () => {
    const day = withValue(withMood(emptyDay('2026-12-04'), 3), 'light-minutes', 30, false);
    expect(withLesionActivity(day)).toEqual({ ...day, symptoms: 'some' });
    const none = withSymptoms(emptyDay('2026-12-04'), 'none');
    expect(withLesionActivity(none)).toBe(none);
  });

  it('writes the span of a closed lesion and lists the newest first', () => {
    const base = { place: null, cause: null, signs: [], photos: [] };
    const { store, lesions } = setup();
    const a = store.add({ startDate: '2026-10-28', ...base });
    store.close(a, '2026-11-03', null);
    const b = store.add({ startDate: '2026-11-20', ...base });
    store.close(b, '2026-11-25', null);
    const [first, second] = closedLesions(lesions());
    expect(closedSpan(first)).toBe('20 al 25 nov · 6 días');
    expect(closedSpan(second)).toBe('28 oct al 3 nov · 7 días');
    expect(closedLesions(lesions().map((l) => ({ ...l, closedDate: null })))).toEqual([]);
  });
});
