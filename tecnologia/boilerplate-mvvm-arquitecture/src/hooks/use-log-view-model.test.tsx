import { act, renderHook } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { createMemoryContentRepository } from '@/data/repositories/content-repository.memory';
import { createMemoryDayRepository, type MemoryDayRepository } from '@/data/repositories/day-repository.memory';
import { createMemoryOwnFieldRepository } from '@/data/repositories/own-field-repository';
import { createMemoryProfileRepository } from '@/data/repositories/profile-repository';
import { ALL_TYPES } from '@/data/synthetic/content';
import type { PorphyriaType } from '@/domain/log/log-layout';
import { RepositoriesContext, type Repositories } from './repositories';
import { useLogViewModel } from './use-log-view-model';

const D = '2026-10-22';

// Inject the in-memory doubles: no phone, no Firebase (AC07).
async function setup(type: PorphyriaType = 'AIP') {
  const days: MemoryDayRepository = createMemoryDayRepository();
  const repos: Repositories = {
    days,
    content: createMemoryContentRepository(),
    ownFields: createMemoryOwnFieldRepository(),
    profile: createMemoryProfileRepository(type),
  };
  const wrapper = ({ children }: { children: ReactNode }) => <RepositoriesContext.Provider value={repos}>{children}</RepositoriesContext.Provider>;
  return { days, ...(await renderHook(() => useLogViewModel(D), { wrapper })) };
}

describe('useLogViewModel', () => {
  it('saves offline at once and uploads when the network comes back (CU-04, 4a)', async () => {
    const { result, days } = await setup();
    await act(() => result.current.setValue('abdominal-pain', 7));
    expect(result.current.state).toBe('unsaved');

    await act(() => result.current.save());
    expect(result.current.state).toBe('saved');
    expect(result.current.pendingUpload).toBe(true);
    expect(result.current.level).toBe('l3');

    await act(() => days.goOnline());
    expect(result.current.pendingUpload).toBe(false);
  });

  it('"Undo" after "No symptoms" restores the previous day', async () => {
    const { result } = await setup();
    await act(() => result.current.setValue('fatigue', 3));
    await act(() => result.current.save());
    await act(() => result.current.noSymptoms());
    expect(result.current.level).toBe('clear');

    await act(() => result.current.undoNoSymptoms());
    expect(result.current.draft.symptoms).toBe('some');
    expect(result.current.draft.values.fatigue).toBe(3);
  });

  it('"Undo" on a day that did not exist clears it', async () => {
    const { result } = await setup();
    await act(() => result.current.noSymptoms());
    await act(() => result.current.undoNoSymptoms());
    expect(result.current.state).toBe('empty');
    expect(result.current.level).toBe('none');
  });

  it.each(ALL_TYPES)('builds the layout for %s', async (type) => {
    const { result } = await setup(type);
    expect(result.current.layout.fields.length).toBeGreaterThan(0);
  });
});
