import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { createMemoryKeyValue } from '@/platform/key-value.memory';
import { createMemoryLightSource } from '@/platform/light-source.memory';
import { createMemoryLocation, LIMA_CELL } from '@/platform/location.memory';
import { createMemoryServices } from '@/platform/services.memory';
import { ServicesContext } from '@/platform/use-services';
import type { LightReading } from '@/shared/domain/light';
import type { PorphyriaType } from '@/shared/domain/profile';
import { LAST_LIGHT_KEY, useTodaysLight, useTodaysLightScreen } from './use-todays-light';

const NOW = new Date(2026, 11, 4, 9, 0);
const clock = { now: () => NOW.getTime() };

const yesterday: LightReading = {
  cell: LIMA_CELL,
  date: '2026-12-03',
  timezone: 'America/Lima',
  uvMax: 7,
  level: 'high',
  hourly: new Array(24).fill(0),
  peak: { level: 'high', from: '10:00', to: '15:00' },
  source: 'Open-Meteo',
  fetchedAt: new Date(2026, 11, 3, 9, 12).toISOString(),
};

async function setup(opts: { type?: PorphyriaType; location?: 'ok' | 'denied' | 'off'; light?: 'high' | 'low' | 'fails'; last?: LightReading } = {}) {
  const keyValue = createMemoryKeyValue(opts.last ? { [LAST_LIGHT_KEY]: { reading: opts.last, place: 'Lima' } } : {});
  const location = createMemoryLocation({ mode: opts.location });
  const light = createMemoryLightSource({ mode: opts.light, clock });
  const services = createMemoryServices({ type: opts.type ?? 'PCT', keyValue, clock, location, light });
  const wrapper = ({ children }: { children: ReactNode }) => <ServicesContext.Provider value={services}>{children}</ServicesContext.Provider>;
  return { services, location, light, ...(await renderHook(() => useTodaysLight(), { wrapper })) };
}

describe('useTodaysLight', () => {
  it('gets today’s light for the cell and keeps it for later', async () => {
    const { result, services } = await setup();
    await waitFor(() => expect(result.current.state.status).toBe('fresh'));
    const state = result.current.state as Extract<typeof result.current.state, { status: 'fresh' }>;
    expect(state.reading.uvMax).toBe(7);
    expect(state.reading.cell).toEqual(LIMA_CELL);
    expect(state.place).toBe('Lima');
    expect(services.keyValue.get(LAST_LIGHT_KEY)).toEqual({ reading: state.reading, place: 'Lima' });
  });

  it('without permission it asks for it and makes nothing up', async () => {
    const { result, light } = await setup({ location: 'denied' });
    await waitFor(() => expect(result.current.state.status).toBe('needs-permission'));
    expect(light.calls).toBe(0);

    await act(() => result.current.activate());
    await waitFor(() => expect(result.current.state.status).toBe('fresh'));
  });

  it('without network it shows yesterday’s reading as old, never as today’s', async () => {
    const seen: string[] = [];
    const { result } = await setup({ light: 'fails', last: yesterday });
    seen.push(result.current.state.status);
    await waitFor(() => expect(result.current.state.status).toBe('stale'));
    expect(seen).not.toContain('fresh');
  });

  it('fails without any saved reading', async () => {
    const { result } = await setup({ light: 'fails' });
    await waitFor(() => expect(result.current.state.status).toBe('unavailable'));
  });

  it('when the network comes back, «Intentar otra vez» brings today’s light', async () => {
    const { result, light } = await setup({ light: 'fails', last: yesterday });
    await waitFor(() => expect(result.current.state.status).toBe('stale'));

    light.setMode('high');
    await act(async () => result.current.retry());
    await waitFor(() => expect(result.current.state.status).toBe('fresh'));
  });

  it('reuses a reading of today from a few minutes ago without asking again', async () => {
    const recent = { ...yesterday, date: '2026-12-04', fetchedAt: new Date(2026, 11, 4, 8, 55).toISOString() };
    const { result, light, location } = await setup({ last: recent });
    expect(result.current.state.status).toBe('fresh');
    expect(light.calls).toBe(0);
    expect(location.calls).toBe(0);
  });

  it.each<PorphyriaType>(['AIP', 'ADP', 'hepatic-general'])('%s never asks for location or light', async (type) => {
    const { result, light, location } = await setup({ type });
    expect(result.current.state.status).toBe('hidden');
    await act(async () => {});
    expect(location.calls).toBe(0);
    expect(light.calls).toBe(0);
  });
});

describe('useTodaysLightScreen', () => {
  // A clock that tests can move: 11:20 on the 4th, as in the spec.
  function movingClock(start: Date) {
    let at = start.getTime();
    return { now: () => at, advance: (minutes: number) => (at += minutes * 60000) };
  }

  async function screenVm(opts: { type?: PorphyriaType; at?: Date } = {}) {
    const clock = movingClock(opts.at ?? new Date(2026, 11, 4, 11, 20));
    const light = createMemoryLightSource({ clock });
    const services = createMemoryServices({ type: opts.type ?? 'PCT', clock, location: createMemoryLocation(), light });
    const wrapper = ({ children }: { children: ReactNode }) => <ServicesContext.Provider value={services}>{children}</ServicesContext.Provider>;
    const hook = await renderHook(() => useTodaysLightScreen(), { wrapper });
    await waitFor(() => expect(hook.result.current.status).toBe('fresh'));
    return { ...hook, clock, light };
  }

  it('starts at the current hour, and moves one hour at a time', async () => {
    const { result } = await screenVm();
    expect(result.current.hour).toBe(11);
    expect(result.current.detail?.label).toBe('11 a. m. · ahora');
    expect(result.current.place).toBe('Hoy · cerca de Lima');
    expect(result.current.summary).toBe('Alto de 10 a. m. a 3 p. m. · pico al mediodía');
    expect(result.current.sunNote).toBe('Con índice bajo tu piel también puede reaccionar a la luz.');

    await act(async () => result.current.nextHour());
    expect(result.current.detail).toEqual({ label: '12 del mediodía', level: 'high', levelText: 'Alto', uv: 7, cloudLine: 'Nubes 35 % · sin nubes sería 8' });

    await act(async () => result.current.nextHour());
    expect(result.current.hour).toBe(13);
    await act(async () => result.current.previousHour());
    expect(result.current.hour).toBe(12);
  });

  it('the hour stays between 12 a. m. and 11 p. m.', async () => {
    const { result } = await screenVm();
    await act(async () => result.current.setHour(30));
    expect(result.current.hour).toBe(23);
    await act(async () => result.current.nextHour());
    expect(result.current.hour).toBe(23);
    await act(async () => result.current.setHour(0));
    await act(async () => result.current.previousHour());
    expect(result.current.hour).toBe(0);
  });

  it('the levels of today open and close, with the current one marked', async () => {
    const { result } = await screenVm();
    expect(result.current.levelsOpen).toBe(false);
    await act(async () => result.current.openLevels());
    expect(result.current.levelsOpen).toBe(true);
    expect(result.current.levelRows?.map((r) => `${r.title} ${r.hours}${r.now ? ' · ahora' : ''}`)).toEqual([
      'Índice UV Alto (6 o más): de 10 a. m. a 3 p. m. · ahora',
      'Índice UV Moderado (3 a 5): de 9 a 10 a. m. y de 3 a 5 p. m.',
      'Índice UV Bajo (0 a 2): de 6 a 9 a. m. y de 5 a 7 p. m.',
      'De noche (0): de 7 p. m. a 6 a. m.',
    ]);
    await act(async () => result.current.closeLevels());
    expect(result.current.levelsOpen).toBe(false);
  });

  it('«Actualizar» waits 15 minutes from the data, then asks again without the saved reading', async () => {
    const { result, clock, light } = await screenVm();
    expect(result.current.foot).toBe('Fuente: Open-Meteo · actualizado hace un momento');
    expect(result.current.refresh).toEqual({ waiting: true, wait: null });
    await act(async () => result.current.onRefresh());
    expect(light.calls).toBe(1);
    expect(result.current.refresh).toEqual({ waiting: true, wait: 'Podrás actualizar en 15 min' });

    clock.advance(4);
    await act(async () => result.current.setHour(12)); // any render reads the clock again
    expect(result.current.refresh).toEqual({ waiting: true, wait: 'Podrás actualizar en 11 min' });

    clock.advance(14);
    await act(async () => result.current.setHour(11));
    expect(result.current.foot).toBe('Fuente: Open-Meteo · actualizado hace 18 min');
    expect(result.current.refresh).toEqual({ waiting: false, wait: null });

    await act(async () => result.current.onRefresh());
    await waitFor(() => expect(light.calls).toBe(2));
    await waitFor(() => expect(result.current.foot).toBe('Fuente: Open-Meteo · actualizado hace un momento'));
    expect(result.current.status).toBe('fresh');
    expect(result.current.refresh).toEqual({ waiting: true, wait: null });
  });

  it('EPP has no number, strip, detail or levels', async () => {
    const { result } = await screenVm({ type: 'EPP' });
    expect(result.current.main).toBeNull();
    expect(result.current.hours).toBeNull();
    expect(result.current.detail).toBeNull();
    expect(result.current.levelRows).toBeNull();
    expect(result.current.sunNote).toBeNull();
    expect(result.current.refresh).toBeNull();
    expect(result.current.visibleLightNote).toMatch(/Ningún pronóstico mide la luz visible/);
  });
});
