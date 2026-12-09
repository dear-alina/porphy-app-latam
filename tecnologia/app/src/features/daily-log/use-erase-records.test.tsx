import { act, renderHook } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { ServicesProvider } from '@/platform/services';
import { createMemoryServices, type MemoryServices } from '@/platform/services.memory';
import { emptyDay, withMood, withValue } from './daily-entry';
import { createDayStore } from './day-store';
import { createDraftStore } from './draft-store';
import { useEraseRecords } from './use-erase-records';

const NOW = new Date(2026, 11, 4, 10).getTime();
const UID = 'synthetic-patient-01';

async function setup(type: 'EPP' | 'CEP') {
  const s = createMemoryServices({ type, clock: { now: () => NOW } });
  const wrapper = ({ children }: { children: ReactNode }) => <ServicesProvider services={s}>{children}</ServicesProvider>;
  const { result } = await renderHook(() => useEraseRecords(), { wrapper });
  return { s, erase: result.current };
}
const store = (s: MemoryServices) => createDayStore(s.localDb, s.keyValue, UID, 'x', () => 1);
const allDays = (s: MemoryServices) => new Promise<{ entryDate: string; values: Record<string, unknown>; mood: number | null }[]>((r) => store(s).observeAll((d) => r([...d]), () => {}));
const docs = (s: MemoryServices, c: string) => new Promise<number>((r) => s.localDb.observeCollection(`patients/${UID}/${c}`, (d) => r(d.size), () => {}));

describe('erasing what was logged when the type changes', () => {
  it('«Borrar solo lo del tipo anterior» takes the old type fields and keeps the mood and her own fields', async () => {
    const { s, erase } = await setup('EPP');
    void store(s).save(withValue(withValue(withMood(emptyDay('2026-12-02'), 4), 'burn-intensity', 5), 'own-1', 3));
    createDraftStore(s.keyValue).save('2026-12-03', withValue(emptyDay('2026-12-03'), 'light-minutes', 30, false));
    await act(() => erase('previous-type', 'EPP', 'AIP'));
    const [day] = await allDays(s);
    expect(day.values).toEqual({ 'own-1': 3 });
    expect(day.mood).toBe(4);
    expect(createDraftStore(s.keyValue).load('2026-12-03')?.values).toEqual({});
  });

  it('keeps a field both types have', async () => {
    const { s, erase } = await setup('EPP');
    void store(s).save(withValue(emptyDay('2026-12-02'), 'abdominal-pain', 6));
    await act(() => erase('previous-type', 'AIP', 'VP'));
    const [day] = await allDays(s);
    expect(day.values).toEqual({ 'abdominal-pain': 6 });
  });

  it('«Borrar todo» takes every day, draft, lesion, photo and her own symptoms and feelings, and keeps other conditions', async () => {
    const { s, erase } = await setup('CEP');
    for (const d of ['2026-12-01', '2026-12-02']) void store(s).save(withMood(emptyDay(d), 3));
    createDraftStore(s.keyValue).save('2026-12-04', withMood(emptyDay('2026-12-04'), 2));
    const photo = await s.camera.files.save('memory://a');
    s.localDb.seed(`patients/${UID}/lesions/les-1`, { id: 'les-1', startDate: '2026-12-01', place: 'hands', cause: null, signs: [], followUps: {}, photos: [{ id: photo, date: '2026-12-01' }], closedDate: null, hours: null, deletedAt: null, createdAt: 1 });
    s.localDb.seed(`patients/${UID}/fields/own-1`, { code: 'own-1', label: 'Mareo', kind: 'yes-no', block: 'symptoms', onlyDay: null, archived: false, createdAt: 1 });
    s.localDb.seed(`patients/${UID}/fields/own-2`, { code: 'own-2', label: 'Tristeza', kind: 'scale', block: 'mood', onlyDay: null, archived: true, createdAt: 2 });
    s.localDb.seed(`patients/${UID}/fields/own-3`, { code: 'own-3', label: 'Tos', kind: 'yes-no', block: 'condition', conditionId: 'cond-asma', onlyDay: null, archived: false, createdAt: 3 });
    s.localDb.seed(`patients/${UID}/conditions/cond-asma`, { id: 'cond-asma', name: 'Asma', color: 'sky', archived: false, createdAt: 1 });
    await act(() => erase('all', 'CEP', 'HEP'));
    expect(await allDays(s)).toEqual([]);
    expect(createDraftStore(s.keyValue).load('2026-12-04')).toBeNull();
    expect(await docs(s, 'lesions')).toBe(0);
    expect(s.camera.stored.size).toBe(0);
    expect(await docs(s, 'fields')).toBe(1); // only the asthma's «Tos»
    expect(await docs(s, 'conditions')).toBe(1);
  });

  it('«Conservar todo» changes nothing', async () => {
    const { s, erase } = await setup('EPP');
    void store(s).save(withValue(emptyDay('2026-12-02'), 'burn-intensity', 5));
    await act(() => erase('keep', 'EPP', 'AIP'));
    expect(await allDays(s)).toHaveLength(1);
  });
});
