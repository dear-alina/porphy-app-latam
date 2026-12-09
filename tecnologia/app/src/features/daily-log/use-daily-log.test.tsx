import { act, renderHook } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import type { KeyValue } from '@/platform/key-value';
import { createMemoryKeyValue } from '@/platform/key-value.memory';
import { createMemoryLocalDb, type MemoryLocalDb } from '@/platform/local-db.memory';
import { createMemoryServices } from '@/platform/services.memory';
import { ServicesContext } from '@/platform/use-services';
import { ALL_PROFILES, type PorphyriaType } from '@/shared/domain/profile';
import { createOwnFieldStore } from './own-field-store';
import { useDailyLog } from './use-daily-log';

const D = '2026-10-22';

// Inject the in-memory doubles: no phone, no Firebase (AC07). Reusing localDb and keyValue
// in a second render simulates the app being closed and opened again.
async function setup(opts: { type?: PorphyriaType; localDb?: MemoryLocalDb; keyValue?: KeyValue; syncEnabled?: boolean } = {}) {
  const services = createMemoryServices({ type: opts.type ?? 'AIP', localDb: opts.localDb, keyValue: opts.keyValue, syncEnabled: opts.syncEnabled });
  const wrapper = ({ children }: { children: ReactNode }) => <ServicesContext.Provider value={services}>{children}</ServicesContext.Provider>;
  return { services, ...(await renderHook(({ date }: { date: string }) => useDailyLog(date), { wrapper, initialProps: { date: D } })) };
}

describe('useDailyLog', () => {
  it('saves offline at once and says it is uploaded only when the server accepts (CU-04, 4a)', async () => {
    const { result, services } = await setup();
    await act(() => result.current.setValue('abdominal-pain', 7));
    expect(result.current.status).toBe('unsaved');

    await act(() => result.current.save());
    expect(result.current.status).toBe('saved-on-phone');
    expect(result.current.level).toBe('low'); // one symptom: «Pocos»;

    await act(() => services.localDb.goOnline());
    expect(result.current.status).toBe('uploaded');
  });

  it('without the copy in the cloud the day stays on the phone, even online (EQ-02)', async () => {
    const { result, services } = await setup({ syncEnabled: false });
    await act(() => result.current.setValue('fatigue', 3));
    await act(() => result.current.save());
    await act(() => services.localDb.goOnline());
    expect(result.current.status).toBe('phone-only');
    expect(services.localDb.uploaded).toBe(0);
  });

  it('turning the copy on uploads the days saved before', async () => {
    const { result, services } = await setup({ syncEnabled: false });
    await act(() => result.current.setValue('fatigue', 3));
    await act(() => result.current.save());
    await act(() => services.localDb.goOnline());
    expect(result.current.status).toBe('phone-only');

    await act(() => services.cloudSync.enable());
    expect(services.localDb.uploaded).toBe(1);
    expect(result.current.status).toBe('uploaded');
  });

  it('shows a rejected write as rejected and keeps the day to try again (CU-04, 4c)', async () => {
    const { result, services } = await setup();
    await act(() => result.current.setValue('fatigue', 4));
    await act(() => result.current.save());

    services.localDb.rejectNext();
    await act(() => services.localDb.goOnline());
    expect(result.current.status).toBe('rejected');
    expect(result.current.day.values.fatigue).toBe(4);
  });

  it('keeps the draft when the app closes before saving (RNF-14)', async () => {
    const keyValue = createMemoryKeyValue();
    const first = await setup({ keyValue });
    await act(() => first.result.current.setValue('fatigue', 5));
    await act(() => first.unmount());

    const second = await setup({ keyValue });
    expect(second.result.current.status).toBe('unsaved');
    expect(second.result.current.day.values.fatigue).toBe(5);
  });

  it('detects a rejection that arrives after the app was reopened', async () => {
    const localDb = createMemoryLocalDb();
    const keyValue = createMemoryKeyValue();
    const first = await setup({ localDb, keyValue });
    await act(() => first.result.current.setValue('fatigue', 6));
    await act(() => first.result.current.save());
    await act(() => first.unmount());

    const second = await setup({ localDb, keyValue });
    expect(second.result.current.status).toBe('saved-on-phone');
    localDb.rejectNext();
    await act(() => localDb.goOnline());
    expect(second.result.current.status).toBe('rejected');
    expect(second.result.current.day.values.fatigue).toBe(6);
  });

  it('a change arriving from the server does not overwrite what the person is writing', async () => {
    const { result, services } = await setup();
    await act(() => result.current.setValue('fatigue', 2));
    await act(() => result.current.save());
    await act(() => result.current.setValue('fatigue', 8)); // editing again before the upload
    await act(() => services.localDb.goOnline());
    expect(result.current.day.values.fatigue).toBe(8);
    expect(result.current.status).toBe('unsaved');
  });

  it('"Undo" after "No symptoms" restores the previous day', async () => {
    const { result } = await setup();
    await act(() => result.current.setValue('fatigue', 3));
    await act(() => result.current.save());
    await act(() => result.current.noSymptoms());
    expect(result.current.level).toBe('clear');

    await act(() => result.current.undoNoSymptoms());
    expect(result.current.day.symptoms).toBe('some');
    expect(result.current.day.values.fatigue).toBe(3);
  });

  it('"Undo" on a day that did not exist clears it', async () => {
    const { result } = await setup();
    await act(() => result.current.noSymptoms());
    await act(() => result.current.undoNoSymptoms());
    expect(result.current.status).toBe('empty');
    expect(result.current.level).toBe('none');
  });

  it.each(ALL_PROFILES)('builds the layout for %s', async (type) => {
    const { result } = await setup({ type });
    expect(result.current.layout.symptoms.length + result.current.layout.skin.length).toBeGreaterThan(0);
    expect(result.current.layout.pain).not.toBeNull();
  });

  it('«Sin síntomas» stays a draft until «Guardar», and changing their mind keeps the values', async () => {
    const { result } = await setup();
    await act(() => result.current.setValue('abdominal-pain', 4));
    await act(() => result.current.setSymptoms('none'));
    expect(result.current.status).toBe('unsaved');
    expect(result.current.day.symptoms).toBe('none');
    await act(() => result.current.setSymptoms('some'));
    expect(result.current.day.values['abdominal-pain']).toBe(4);
    await act(() => result.current.setSymptoms('none'));
    await act(() => result.current.save());
    expect(result.current.level).toBe('clear');
  });

  it('the light and the mood do not answer the symptoms question', async () => {
    const { result } = await setup({ type: 'EPP' });
    await act(() => result.current.setValue('light-minutes', 30));
    await act(() => result.current.setValue('anxiety', 3));
    expect(result.current.day.symptoms).toBeNull();
  });

  it('marks ER or hospital, one at a time, and the period', async () => {
    const { result } = await setup();
    await act(() => result.current.setErOrHospital(true, false));
    await act(() => result.current.setErOrHospital(false, true));
    await act(() => result.current.setPeriod(true));
    expect(result.current.day).toMatchObject({ erVisit: false, hospitalStay: true, period: true, symptoms: null });
  });

  it('a type change in the profile changes the fields without remounting', async () => {
    const { result, services } = await setup();
    expect(result.current.layout.light).toBeNull();
    await act(() => services.keyValue.set('profile.type', 'EPP'));
    expect(result.current.layout.skin.map((f) => f.code)).toEqual(['burn-intensity', 'warning-signs']);
    expect(result.current.layout.light).not.toBeNull();
  });

  it('after a type change, saving an old day keeps what was logged with the old type', async () => {
    const { result, services, rerender } = await setup();
    await act(() => rerender({ date: '2026-12-02' }));
    await act(() => result.current.setValue('abdominal-pain', 6));
    await act(() => result.current.save());
    await act(() => services.keyValue.set('profile.type', 'EPP'));
    await act(() => result.current.setValue('burn-intensity', 3));
    await act(() => result.current.save());
    expect(result.current.day.values).toEqual({ 'abdominal-pain': 6, 'burn-intensity': 3 });
  });

  it('keeps the draft of each day when changing day without saving', async () => {
    const { result, rerender } = await setup();
    await act(() => result.current.setValue('abdominal-pain', 4));
    await act(() => rerender({ date: '2026-12-02' }));
    expect(result.current.day.values).toEqual({});
    expect(result.current.status).toBe('empty');
    await act(() => rerender({ date: D }));
    expect(result.current.day.values['abdominal-pain']).toBe(4);
    expect(result.current.status).toBe('unsaved');
  });

  it('shows her own fields after those of the type, and deleting one takes it out of every day and of an old draft', async () => {
    const { result, services, rerender } = await setup();
    const fields = createOwnFieldStore(services.localDb, services.session.uid(), () => 5);
    await act(() => {
      fields.add({ label: 'Dolor en el pecho', kind: 'scale', block: 'symptoms', onlyDay: null });
    });
    const chest = result.current.layout.symptoms.at(-1)!;
    expect(chest).toMatchObject({ label: 'Dolor en el pecho', own: { code: 'own-5' } });

    await act(() => result.current.setValue('own-5', 6));
    await act(() => result.current.save());
    await act(() => rerender({ date: '2026-12-02' }));
    await act(() => result.current.setValue('own-5', 2)); // an old draft with the code
    await act(() => rerender({ date: D }));

    await act(() => result.current.deleteOwnField(chest.own!));
    expect(result.current.day.values['own-5']).toBeUndefined();
    expect(result.current.layout.symptoms.some((f) => f.code === 'own-5')).toBe(false);

    await act(() => rerender({ date: '2026-12-02' }));
    await act(() => result.current.save());
    expect(result.current.day.values['own-5']).toBeUndefined();
  });
});
