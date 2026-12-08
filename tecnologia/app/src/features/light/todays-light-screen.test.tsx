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

describe('today’s light', () => {
  it('a high day: place, the maximum with its level, the stretch and the source', async () => {
    await openLight(person('CEP').services);
    expect(await screen.findByText('Hoy · cerca de Lima')).toBeTruthy();
    expect(screen.getByLabelText('Índice UV máximo 7')).toBeTruthy();
    expect(screen.getAllByText('Alto').length).toBeGreaterThan(0);
    expect(screen.getByText('Más alto a las 12:00 · alto de 10:00 a 15:00')).toBeTruthy();
    expect(screen.getByText('Fuente: Open-Meteo')).toBeTruthy();
    expect(screen.getByTestId('now-mark')).toBeTruthy();
    expect(screen.queryByText(/segur|sin riesgo/i)).toBeNull();
  });

  it('a low day: «Bajo todo el día» and a low index is not the same as not reacting', async () => {
    await openLight(person('VP', { light: 'low' }).services);
    expect(await screen.findByText('Bajo todo el día')).toBeTruthy();
    expect(screen.getByLabelText('Índice UV máximo 2')).toBeTruthy();
    expect(screen.getAllByText('Un índice UV bajo no es lo mismo que no reaccionar.').length).toBeGreaterThan(0);
  });

  it('slides to noon: 12:00, high, 7, 8 with a clear sky, 35 % clouds, the temperature and the note', async () => {
    await openLight(person('PCT').services);
    expect(await screen.findByText('11:00 · ahora')).toBeTruthy();
    expect(screen.getByText('Desliza para ver cada hora')).toBeTruthy();
    const strip = screen.getByRole('adjustable', { name: 'Hora' });
    await act(async () => fireEvent(strip, 'accessibilityAction', { nativeEvent: { actionName: 'increment' } }));
    expect(hourLabel()).toBe('12:00');
    expect(screen.getByText('8')).toBeTruthy();
    expect(screen.getByText('35 %')).toBeTruthy();
    expect(screen.getByText('25,4 °C')).toBeTruthy();
    expect(screen.getByText('Las nubes lo bajaron 1 punto.')).toBeTruthy();
    expect(strip.props.accessibilityValue).toEqual({ text: '12:00, índice UV 7, Alto' });
  });

  it('«Hora siguiente» twice from 11:00 shows 13:00; «Hora anterior» goes back', async () => {
    await openLight(person('PCT').services);
    await screen.findByText('11:00 · ahora');
    await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Hora siguiente' })));
    await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Hora siguiente' })));
    expect(hourLabel()).toBe('13:00');
    await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Hora anterior' })));
    expect(hourLabel()).toBe('12:00');
  });

  it('at night: «De noche», index 0 and its note, never «safe»', async () => {
    at = new Date(2026, 11, 4, 22, 10).getTime();
    await openLight(person('PCT').services);
    expect(await screen.findByText('22:00 · ahora')).toBeTruthy();
    expect(screen.getByText('De noche')).toBeTruthy();
    expect(screen.getByText('De noche el índice UV es 0.')).toBeTruthy();
    expect(screen.queryByText(/segur|sin riesgo/i)).toBeNull();
  });

  it('today’s levels: starts at the current one, «Moderado» shows its hours', async () => {
    await openLight(person('PCT').services);
    expect(await screen.findByText('Niveles de hoy')).toBeTruthy();
    expect(screen.getByText('Alto: 6 o más')).toBeTruthy();
    expect(screen.getByText('Máximo 7 a las 12:00; con cielo despejado, 8.')).toBeTruthy();
    await act(async () => fireEvent.press(screen.getByRole('radio', { name: 'Moderado' })));
    expect(screen.getByText('Moderado: de 3 a 5')).toBeTruthy();
    expect(screen.getByText('De 9:00 a 10:00 y de 15:00 a 17:00.')).toBeTruthy();
  });

  it('a level that did not happen today', async () => {
    await openLight(person('VP', { light: 'low' }).services);
    await screen.findByText('Niveles de hoy');
    await act(async () => fireEvent.press(screen.getByRole('radio', { name: 'Alto' })));
    expect(screen.getByText('Alto: 6 o más')).toBeTruthy();
    expect(screen.getByText('Hoy no llegó a este nivel.')).toBeTruthy();
  });

  it('«Actualizar» waits 15 minutes from the data, then asks again', async () => {
    const { services, light } = person('PCT');
    await openLight(services);
    expect(await screen.findByText('Actualizado hace un momento')).toBeTruthy();
    expect(screen.getByRole('button', { name: /Actualizar en 15 min/ }).props.accessibilityState.disabled).toBe(true);

    at += 18 * 60000;
    await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Hora siguiente' })));
    expect(screen.getByText('Actualizado hace 18 min')).toBeTruthy();
    await act(async () => fireEvent.press(screen.getByRole('button', { name: /Actualizar$/ })));
    expect(await screen.findByText('Actualizado hace un momento')).toBeTruthy();
    expect(screen.getByRole('button', { name: /Actualizar en 15 min/ })).toBeTruthy();
    expect(light.calls).toBe(2);
  });

  it('XLP: no number, level, strip, detail or levels, and why', async () => {
    await openLight(person('XLP').services);
    expect(await screen.findByText(/Ningún pronóstico mide la luz visible que afecta en la EPP y la XLP/)).toBeTruthy();
    expect(screen.getByText('Hoy · cerca de Lima')).toBeTruthy();
    expect(screen.queryByText(/Índice UV|Alto|Bajo|Moderado|Por hora|Niveles de hoy/)).toBeNull();
    expect(screen.queryByTestId('hour-strip')).toBeNull();
  });

  it('without permission it asks to turn on approximate location, with nothing made up', async () => {
    const { services, light } = person('PCT', { location: 'denied' });
    await openLight(services);
    expect(await screen.findByText('Activa la ubicación aproximada para ver la luz de tu zona.')).toBeTruthy();
    expect(screen.queryByLabelText(/Índice UV máximo/)).toBeNull();
    expect(light.calls).toBe(0);

    await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Activar ubicación' })));
    expect(await screen.findByText('Hoy · cerca de Lima')).toBeTruthy();
  });

  it('offline with yesterday’s reading: the last reading in caution, without strip or levels', async () => {
    const { services, light } = person('PCT', { light: 'fails', last: yesterday });
    await openLight(services);
    expect(await screen.findByText('Última lectura · cerca de Lima')).toBeTruthy();
    expect(screen.getByLabelText('Índice UV máximo 7')).toBeTruthy();
    expect(screen.getByText('Sin conexión. Actualizado ayer, 9:12 · puede haber cambiado.')).toBeTruthy();
    expect(screen.queryByText('Por hora')).toBeNull();
    expect(screen.queryByText('Niveles de hoy')).toBeNull();
    expect(screen.queryByText(/^Hoy ·/)).toBeNull();

    light.setMode('high');
    await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Intentar otra vez' })));
    expect(await screen.findByText('Actualizado hace un momento')).toBeTruthy();
  });

  it('a reading saved before the hourly detail still shows, without the detail', async () => {
    const earlier = { ...yesterday, date: '2026-12-04', hourly: [0, 0, 0, 0, 0, 0, 0, 0.4, 1.8, 4.6, 6.2, 6.8, 7.1, 6.9, 6.1, 4.5, 3.4, 1.7, 0.5, 0, 0, 0, 0, 0], fetchedAt: new Date(2026, 11, 4, 11, 10).toISOString() };
    await openLight(person('PCT', { last: earlier }).services);
    expect(await screen.findByText('11:00 · ahora')).toBeTruthy();
    expect(screen.getByText('Índice UV')).toBeTruthy();
    expect(screen.queryByText('Con cielo despejado')).toBeNull();
    expect(screen.getByText('Máximo 7 a las 12:00.')).toBeTruthy();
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
