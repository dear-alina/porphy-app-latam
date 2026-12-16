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

// 11:20 on the 4th, as in the spec; tests can move it.
let at = new Date(2026, 11, 4, 11, 20).getTime();
const clock = { now: () => at };
beforeEach(() => {
  at = new Date(2026, 11, 4, 11, 20).getTime();
});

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

const hourLabel = () => screen.getByTestId('hour-label').props.children;

const heroLabel = (uv: number, level: string, place = 'Hoy · cerca de Lima') => `Índice UV máximo de hoy, ${place}: ${uv}, ${level}`;

describe('today’s light', () => {
  it('a high day: the card with the index, the place and the level, the stretch, the note and the source', async () => {
    await openLight(person('CEP').services);
    expect(await screen.findByText('Hoy · cerca de Lima')).toBeTruthy();
    expect(screen.getByLabelText(heroLabel(7, 'Alto'))).toBeTruthy();
    expect(screen.getByText('Índice UV máximo de hoy')).toBeTruthy();
    expect(screen.getByText('Alto de 10 a. m. a 3 p. m. · pico al mediodía')).toBeTruthy();
    expect(screen.getByText('Con índice bajo tu piel también puede reaccionar a la luz.')).toBeTruthy();
    expect(screen.getByText('Fuente: Open-Meteo · actualizado hace un momento')).toBeTruthy();
    expect(screen.getByTestId('now-mark')).toBeTruthy();
    for (const label of ['12 a. m.', '6 a. m.', '12 m.', '6 p. m.']) expect(screen.getAllByText(label).length).toBeGreaterThan(0);
    expect(screen.queryByText(/segur|sin riesgo/i)).toBeNull();
  });

  it('a low day: low through the daylight, with the note', async () => {
    await openLight(person('VP', { light: 'low' }).services);
    expect(await screen.findByText('Bajo de 6 a. m. a 7 p. m. · pico al mediodía')).toBeTruthy();
    expect(screen.getByLabelText(heroLabel(2, 'Bajo'))).toBeTruthy();
    expect(screen.getByText('Con índice bajo tu piel también puede reaccionar a la luz.')).toBeTruthy();
  });

  it('slides to noon: 12 del mediodía, high, 7 and what the clouds did', async () => {
    await openLight(person('PCT').services);
    expect(await screen.findByText('11 a. m. · ahora')).toBeTruthy();
    const strip = screen.getByRole('adjustable', { name: 'Hora' });
    await act(async () => fireEvent(strip, 'accessibilityAction', { nativeEvent: { actionName: 'increment' } }));
    expect(hourLabel()).toBe('12 del mediodía');
    expect(screen.getByLabelText('Índice UV 7')).toBeTruthy();
    expect(screen.getByText('Índice UV a esta hora')).toBeTruthy();
    expect(screen.getByText('Nubes 35 % · sin nubes sería 8')).toBeTruthy();
    expect(strip.props.accessibilityValue).toEqual({ text: '12 del mediodía, índice UV 7, Alto' });
  });

  it('«Hora siguiente» twice from 11 a. m. shows 1 p. m.; «Hora anterior» goes back', async () => {
    await openLight(person('PCT').services);
    await screen.findByText('11 a. m. · ahora');
    await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Hora siguiente' })));
    await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Hora siguiente' })));
    expect(hourLabel()).toBe('1 p. m.');
    await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Hora anterior' })));
    expect(hourLabel()).toBe('12 del mediodía');
  });

  it('at night: «De noche», index 0 and its line, never «safe»', async () => {
    at = new Date(2026, 11, 4, 22, 10).getTime();
    await openLight(person('PCT').services);
    expect(await screen.findByText('10 p. m. · ahora')).toBeTruthy();
    expect(screen.getByText('De noche')).toBeTruthy();
    expect(screen.getByText('De noche el índice UV es 0.')).toBeTruthy();
    expect(screen.queryByText(/segur|sin riesgo/i)).toBeNull();
  });

  it('ⓘ opens today’s levels with exact hours and the current one marked; «Cerrar» closes them', async () => {
    await openLight(person('PCT').services);
    await screen.findByText('11 a. m. · ahora');
    expect(screen.queryByText('Niveles de hoy')).toBeNull();
    await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Ver niveles de hoy' })));
    expect(screen.getByText('Niveles de hoy')).toBeTruthy();
    expect(screen.getByText('Índice UV Alto (6 o más):')).toBeTruthy();
    expect(screen.getByText('de 10 a. m. a 3 p. m.')).toBeTruthy();
    expect(screen.getByText('Ahora')).toBeTruthy();
    expect(screen.getByText('de 9 a 10 a. m. y de 3 a 5 p. m.')).toBeTruthy();
    expect(screen.getByText('de 6 a 9 a. m. y de 5 a 7 p. m.')).toBeTruthy();
    expect(screen.getByText('De noche (0):')).toBeTruthy();
    expect(screen.getByText('de 7 p. m. a 6 a. m.')).toBeTruthy();
    await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Cerrar' })));
    expect(screen.queryByText('Niveles de hoy')).toBeNull();
  });

  it('a level that does not happen today', async () => {
    await openLight(person('VP', { light: 'low' }).services);
    await act(async () => fireEvent.press(await screen.findByRole('button', { name: 'Ver niveles de hoy' })));
    expect(screen.getAllByText('Hoy no llega a este nivel')).toHaveLength(2);
  });

  it('«Actualizar» before 15 minutes only says how long is left; after, it asks again', async () => {
    const { services, light } = person('PCT');
    await openLight(services);
    expect(await screen.findByText('Fuente: Open-Meteo · actualizado hace un momento')).toBeTruthy();
    const refresh = () => screen.getByRole('button', { name: 'Actualizar' });
    expect(refresh().props.accessibilityState.disabled).toBe(true);
    await act(async () => fireEvent.press(refresh()));
    expect(screen.getByText('Podrás actualizar en 15 min')).toBeTruthy();
    expect(light.calls).toBe(1);

    at += 18 * 60000;
    await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Hora siguiente' })));
    expect(screen.getByText('Fuente: Open-Meteo · actualizado hace 18 min')).toBeTruthy();
    expect(screen.queryByText(/Podrás actualizar/)).toBeNull();
    await act(async () => fireEvent.press(refresh()));
    expect(await screen.findByText('Fuente: Open-Meteo · actualizado hace un momento')).toBeTruthy();
    expect(refresh().props.accessibilityState.disabled).toBe(true);
    expect(light.calls).toBe(2);
  });

  it('XLP: no number, level, strip, detail or levels, and why', async () => {
    await openLight(person('XLP').services);
    expect(await screen.findByText(/Ningún pronóstico mide la luz visible que afecta en la EPP y la XLP/)).toBeTruthy();
    expect(screen.getByText('Hoy · cerca de Lima')).toBeTruthy();
    expect(screen.queryByText(/Índice UV|Alto|Bajo|Moderado|Por hora|Niveles de hoy|Con índice bajo/)).toBeNull();
    expect(screen.queryByRole('button', { name: 'Ver niveles de hoy' })).toBeNull();
    expect(screen.queryByTestId('hour-strip')).toBeNull();
  });

  it('without permission it asks to turn on approximate location, with nothing made up', async () => {
    const { services, light } = person('PCT', { location: 'denied' });
    await openLight(services);
    expect(await screen.findByText('Activa la ubicación aproximada para ver la luz de tu zona.')).toBeTruthy();
    expect(screen.queryByLabelText(/Índice UV máximo de hoy/)).toBeNull();
    expect(light.calls).toBe(0);

    await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Activar ubicación' })));
    expect(await screen.findByText('Hoy · cerca de Lima')).toBeTruthy();
  });

  it('offline with yesterday’s reading: the last reading in caution, without strip or levels', async () => {
    const { services, light } = person('PCT', { light: 'fails', last: yesterday });
    await openLight(services);
    expect(await screen.findByText('Última lectura · cerca de Lima')).toBeTruthy();
    expect(screen.getByLabelText(heroLabel(7, 'Alto', 'Última lectura · cerca de Lima'))).toBeTruthy();
    expect(screen.getByText('Sin conexión. Actualizado ayer, 9:12 a. m. · puede haber cambiado.')).toBeTruthy();
    expect(screen.queryByText('Por hora')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Ver niveles de hoy' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Actualizar' })).toBeNull();
    expect(screen.queryByText(/^Hoy ·/)).toBeNull();

    light.setMode('high');
    await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Intentar otra vez' })));
    expect(await screen.findByText('Fuente: Open-Meteo · actualizado hace un momento')).toBeTruthy();
  });

  it('a reading saved before the hourly detail still shows, without the detail', async () => {
    const earlier = { ...yesterday, date: '2026-12-04', hourly: [0, 0, 0, 0, 0, 0, 0, 0.4, 1.8, 4.6, 6.2, 6.8, 7.1, 6.9, 6.1, 4.5, 3.4, 1.7, 0.5, 0, 0, 0, 0, 0], fetchedAt: new Date(2026, 11, 4, 11, 10).toISOString() };
    await openLight(person('PCT', { last: earlier }).services);
    expect(await screen.findByText('11 a. m. · ahora')).toBeTruthy();
    expect(screen.getByLabelText('Índice UV 7')).toBeTruthy();
    expect(screen.queryByText(/^Nubes/)).toBeNull();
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
