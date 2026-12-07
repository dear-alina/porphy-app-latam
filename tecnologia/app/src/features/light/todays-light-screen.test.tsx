import { act, fireEvent, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import { renderRouter } from 'expo-router/testing-library';
import { Text } from 'react-native';
import { RootNavigator } from '@/app/_layout';
import Index from '@/app/index';
import LightRoute from '@/app/light';
import { createMemoryKeyValue } from '@/platform/key-value.memory';
import { createMemoryLightSource, type MemoryLightMode } from '@/platform/light-source.memory';
import { createMemoryLocation, LIMA_CELL, type MemoryLocationMode } from '@/platform/location.memory';
import { ServicesProvider } from '@/platform/services';
import { createMemoryServices, type MemoryServices } from '@/platform/services.memory';
import type { LightReading } from '@/shared/domain/light';
import type { PorphyriaType } from '@/shared/domain/profile';
import { LAST_LIGHT_KEY } from './use-todays-light';

const clock = { now: () => new Date(2026, 11, 4, 9, 0).getTime() };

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

function routes(services: MemoryServices) {
  return {
    _layout: function Layout() {
      return (
        <ServicesProvider services={services}>
          <RootNavigator />
        </ServicesProvider>
      );
    },
    index: Index,
    '(app)/home': function Home() {
      return <Text>Pantalla de inicio</Text>;
    },
    light: LightRoute,
  };
}

function person(type: PorphyriaType, opts: { light?: MemoryLightMode; location?: MemoryLocationMode; last?: LightReading } = {}) {
  const location = createMemoryLocation({ mode: opts.location });
  const light = createMemoryLightSource({ mode: opts.light, clock });
  const keyValue = createMemoryKeyValue(opts.last ? { [LAST_LIGHT_KEY]: { reading: opts.last, place: 'Lima' } } : {});
  return { services: createMemoryServices({ type, clock, keyValue, location, light }), location, light };
}

// The light opens on top of the home, as from the home's quick access.
async function openLight(services: MemoryServices) {
  await renderRouter(routes(services), { initialUrl: '/' });
  await screen.findByText('Pantalla de inicio');
  await act(async () => router.push('/light'));
}

describe('today’s light', () => {
  it('a high day: title, stretch, place, the 24 hours and the source', async () => {
    await openLight(person('CEP').services);
    expect(await screen.findByText('Índice UV 7 · Alto hoy')).toBeTruthy();
    expect(screen.getByText('Alto de 10:00 a 15:00')).toBeTruthy();
    expect(screen.getByText('Cerca de Lima')).toBeTruthy();
    expect(screen.getByText('Índice UV por hora')).toBeTruthy();
    expect(screen.getByTestId('now-mark')).toBeTruthy();
    expect(screen.getByText('Pronóstico de Open-Meteo.')).toBeTruthy();
    expect(screen.getByText('Actualizado hoy, 9:00')).toBeTruthy();
    expect(screen.queryByText(/segur|sin riesgo/i)).toBeNull();
  });

  it('a low day says a low index is not the same as not reacting', async () => {
    await openLight(person('VP', { light: 'low' }).services);
    expect(await screen.findByText('Índice UV 2 · Bajo hoy')).toBeTruthy();
    expect(screen.getByText('Bajo todo el día')).toBeTruthy();
    expect(screen.getByText(/Un índice UV bajo no es lo mismo que no reaccionar\./)).toBeTruthy();
  });

  it('XLP: no number, level or strip, and why', async () => {
    await openLight(person('XLP').services);
    expect(await screen.findByText(/Ningún pronóstico mide la luz visible que afecta en la EPP y la XLP/)).toBeTruthy();
    expect(screen.getByText('Cerca de Lima')).toBeTruthy();
    expect(screen.queryByText(/Índice UV|Alto|Bajo|Moderado/)).toBeNull();
  });

  it('without permission it asks to turn on approximate location, with nothing made up', async () => {
    const { services, light } = person('PCT', { location: 'denied' });
    await openLight(services);
    expect(await screen.findByText('Activa la ubicación aproximada para ver la luz de tu zona.')).toBeTruthy();
    expect(screen.queryByText(/Índice UV \d/)).toBeNull();
    expect(light.calls).toBe(0);

    await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Activar ubicación' })));
    expect(await screen.findByText('Índice UV 7 · Alto hoy')).toBeTruthy();
  });

  it('offline with yesterday’s reading: the old reading, its time, in caution, without the strip', async () => {
    const { services, light } = person('PCT', { light: 'fails', last: yesterday });
    await openLight(services);
    expect(await screen.findByText('Sin conexión. Última lectura: Índice UV 7 · Alto.')).toBeTruthy();
    expect(screen.getByText('Actualizado ayer, 9:12 · puede haber cambiado')).toBeTruthy();
    expect(screen.queryByText('Índice UV por hora')).toBeNull();
    expect(screen.queryByText(/Alto hoy/)).toBeNull();

    light.setMode('high');
    await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Intentar otra vez' })));
    expect(await screen.findByText('Actualizado hoy, 9:00')).toBeTruthy();
  });

  it('without any reading: «No pudimos traer la luz de hoy.» with «Intentar otra vez»', async () => {
    await openLight(person('PCT', { light: 'fails' }).services);
    expect(await screen.findByText('No pudimos traer la luz de hoy.')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Intentar otra vez' })).toBeTruthy();
  });

  it('a person with AIP never reaches the light, and nothing asks for location', async () => {
    const { services, location } = person('AIP');
    await openLight(services);
    expect(await screen.findByText('Pantalla de inicio')).toBeTruthy();
    expect(location.calls).toBe(0);
  });
});
