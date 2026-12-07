import { act, renderHook } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { createMemoryServices } from '@/platform/services.memory';
import { ServicesContext } from '@/platform/use-services';
import { useDailyLog } from './use-daily-log';
import { useLoggedCount } from './use-logged-count';

const UID = 'synthetic-patient-01';
const day = (date: string, symptoms: 'none' | 'some' | null) => ({
  entryDate: date,
  symptoms,
  values: {},
  mood: null,
  erVisit: false,
  hospitalStay: false,
  updatedAt: 1,
  deviceId: 'd',
});

async function setup(seed: [string, 'none' | 'some' | null][] = []) {
  const services = createMemoryServices({ type: 'AIP' });
  for (const [date, symptoms] of seed) services.localDb.seed(`patients/${UID}/days/${date}`, day(date, symptoms));
  const wrapper = ({ children }: { children: ReactNode }) => <ServicesContext.Provider value={services}>{children}</ServicesContext.Provider>;
  return { services, ...(await renderHook(() => ({ count: useLoggedCount(), log: useDailyLog('2026-12-04') }), { wrapper })) };
}

describe('useLoggedCount', () => {
  it('counts every day with something saved, days without symptoms included', async () => {
    const { result } = await setup([
      ['2026-12-01', 'some'],
      ['2026-12-02', 'none'],
      ['2026-12-03', null], // opened but never answered: not logged
    ]);
    expect(result.current.count).toBe(2);
  });

  it('goes up with «Sin síntomas» and back down with «Deshacer»', async () => {
    const { result } = await setup([['2026-12-01', 'some']]);
    expect(result.current.count).toBe(1);

    await act(() => result.current.log.noSymptoms());
    expect(result.current.count).toBe(2);

    await act(() => result.current.log.undoNoSymptoms());
    expect(result.current.count).toBe(1);
  });
});
