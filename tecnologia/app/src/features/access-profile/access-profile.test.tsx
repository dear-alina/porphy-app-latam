import { act, renderHook } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { createMemoryContentSource } from '@/platform/content-source.memory';
import { createMemoryServices, syntheticProfile, type MemoryServices } from '@/platform/services.memory';
import { ServicesContext } from '@/platform/use-services';
import { useProfile, useProfileState } from './index';

function wrapperFor(services: MemoryServices) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return <ServicesContext.Provider value={services}>{children}</ServicesContext.Provider>;
  };
}

describe('access-profile', () => {
  it('without a profile document, onboarding is pending and nothing is invented', async () => {
    const services = createMemoryServices();
    const { result } = await renderHook(() => useProfileState(services.session.current()?.uid ?? null), { wrapper: wrapperFor(services) });
    expect(result.current.status).toBe('missing');
    expect(services.keyValue.get('profile.type')).toBeNull();
  });

  it('with a profile document, the state is ready and useProfile gives its type', async () => {
    const services = createMemoryServices();
    const uid = services.session.uid();
    const { result } = await renderHook(
      () => ({ state: useProfileState(uid), type: services.keyValue.get('profile.type') }),
      { wrapper: wrapperFor(services) },
    );
    await act(() => services.localDb.set(`patients/${uid}`, syntheticProfile('HCP')));
    expect(result.current.state.status).toBe('ready');

    const profile = await renderHook(() => useProfile(), { wrapper: wrapperFor(services) });
    expect(profile.result.current.type).toBe('HCP');
  });

  it('asks for the terms again when their version changes (RF-48)', async () => {
    const base = createMemoryServices({ type: 'AIP' });
    const services: MemoryServices = { ...base, content: createMemoryContentSource({ legal: { version: '2', versionLabel: '2', privacy: 'p', terms: 't' } }) };
    const { result } = await renderHook(() => useProfileState(services.session.uid()), { wrapper: wrapperFor(services) });
    expect(result.current.status).toBe('terms-outdated');
  });
});
