import { act, renderHook } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import type { KeyValue } from '@/platform/key-value';
import { createMemoryKeyValue } from '@/platform/key-value.memory';
import { createMemoryLocalDb, type MemoryLocalDb } from '@/platform/local-db.memory';
import { createMemoryServices } from '@/platform/services.memory';
import { ServicesContext } from '@/platform/use-services';
import { ALL_PROFILES, type PorphyriaType } from '@/shared/domain/profile';
import { useDailyLog } from './use-daily-log';

const D = '2026-10-22';

// Inject the in-memory doubles: no phone, no Firebase (AC07). Reusing localDb and keyValue
// in a second render simulates the app being closed and opened again.
async function setup(opts: { type?: PorphyriaType; localDb?: MemoryLocalDb; keyValue?: KeyValue; syncEnabled?: boolean } = {}) {
  const services = createMemoryServices({ type: opts.type ?? 'AIP', localDb: opts.localDb, keyValue: opts.keyValue, syncEnabled: opts.syncEnabled });
  const wrapper = ({ children }: { children: ReactNode }) => <ServicesContext.Provider value={services}>{children}</ServicesContext.Provider>;
  return { services, ...(await renderHook(() => useDailyLog(D), { wrapper })) };
}

describe('useDailyLog', () => {
  it('saves offline at once and says it is uploaded only when the server accepts (CU-04, 4a)', async () => {
    const { result, services } = await setup();
    await act(() => result.current.setValue('abdominal-pain', 7));
    expect(result.current.status).toBe('unsaved');

    await act(() => result.current.save());
    expect(result.current.status).toBe('saved-on-phone');
    expect(result.current.level).toBe('l3');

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
    expect(result.current.layout.fields.length).toBeGreaterThan(0);
  });
});
