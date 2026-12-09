import { act, renderHook } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { createMemoryServices } from '@/platform/services.memory';
import { ServicesContext } from '@/platform/use-services';
import { useSyncState } from './use-sync-state';

describe('useSyncState', () => {
  it('says writes are pending while they wait for the connection, and not once they went up', async () => {
    const services = createMemoryServices({ type: 'PCT' });
    services.localDb.goOnline();
    const wrapper = ({ children }: { children: ReactNode }) => <ServicesContext.Provider value={services}>{children}</ServicesContext.Provider>;
    const { result } = await renderHook(() => useSyncState(), { wrapper });
    expect(result.current.pending).toBe(false);
    await act(async () => services.localDb.goOffline());
    await act(async () => void services.localDb.set('patients/u/days/2026-12-04', { date: 4 }));
    expect(result.current.pending).toBe(true);
    await act(async () => services.localDb.goOnline());
    expect(result.current.pending).toBe(false);
  });
});
