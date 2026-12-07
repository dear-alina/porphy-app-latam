import { act, fireEvent, screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import { Text } from 'react-native';
import AppTabs from '@/app/(app)/_layout';
import HomeRoute from '@/app/(app)/home';
import { RootNavigator } from '@/app/_layout';
import Index from '@/app/index';
import LightRoute from '@/app/light';
import { createMemoryLightSource, type MemoryLightMode } from '@/platform/light-source.memory';
import { createMemoryLocation } from '@/platform/location.memory';
import { ServicesProvider } from '@/platform/services';
import { createMemoryServices, syntheticProfile, type MemoryServices } from '@/platform/services.memory';
import type { PorphyriaType } from '@/shared/domain/profile';

const UID = 'synthetic-patient-01';
const clock = { now: () => new Date(2026, 11, 4, 9, 0).getTime() };

function routes(services: MemoryServices) {
  const label = (text: string) =>
    function Screen() {
      return <Text>{text}</Text>;
    };
  return {
    _layout: function Layout() {
      return (
        <ServicesProvider services={services}>
          <RootNavigator />
        </ServicesProvider>
      );
    },
    index: Index,
    '(app)/_layout': AppTabs,
    '(app)/home': HomeRoute,
    '(app)/log': label('Registro del día'),
    '(app)/care': label('Pantalla de cuidados'),
    '(app)/profile': label('Pantalla de perfil'),
    light: LightRoute,
  };
}

// `days`: how many days are already logged before today, and how many of them without symptoms.
function person(type: PorphyriaType, opts: { light?: MemoryLightMode; days?: number; withoutSymptoms?: number; today?: boolean } = {}) {
  const location = createMemoryLocation();
  const services = createMemoryServices({ type, clock, location, light: createMemoryLightSource({ mode: opts.light, clock }) });
  services.localDb.seed(`patients/${UID}`, { ...syntheticProfile(type), givenNames: 'Ana' });
  const days = opts.days ?? 0;
  for (let i = 1; i <= days; i++) {
    const date = new Date(2026, 10, i).toISOString().slice(0, 10);
    const symptoms = i <= (opts.withoutSymptoms ?? 0) ? 'none' : 'some';
    services.localDb.seed(`patients/${UID}/days/${date}`, { entryDate: date, symptoms, values: {}, mood: null, erVisit: false, hospitalStay: false, updatedAt: 1, deviceId: 'd' });
  }
  if (opts.today) {
    services.localDb.seed(`patients/${UID}/days/2026-12-04`, { entryDate: '2026-12-04', symptoms: 'some', values: { fatigue: 3 }, mood: null, erVisit: false, hospitalStay: false, updatedAt: 1, deviceId: 'd' });
  }
  return { services, location };
}

async function openHome(services: MemoryServices) {
  await renderRouter(routes(services), { initialUrl: '/' });
  await screen.findByText(/^Buen/);
}

describe('home', () => {
  it('a person with PCT at 9:00 sees the greeting, the date and today’s UV', async () => {
    await openHome(person('PCT').services);
    expect(screen.getByText('Buenos días, Ana.')).toBeTruthy();
    expect(screen.getByText('viernes, 4 de diciembre')).toBeTruthy();
    expect(screen.getByText('Hoy')).toBeTruthy();
    expect(await screen.findByText('Índice UV 7 · alto')).toBeTruthy();
  });

  it('a person with EPP sees «Luz de hoy» without a number, and it opens the light', async () => {
    await openHome(person('EPP').services);
    await act(async () => {});
    expect(screen.queryByText(/Índice UV/)).toBeNull();
    await act(async () => fireEvent.press(screen.getByRole('link', { name: /Luz de hoy/ })));
    expect(await screen.findByText(/Ningún pronóstico mide la luz visible/)).toBeTruthy();
  });

  it('a person with AIP sees the log line, never the light, and nothing asks for location', async () => {
    const { services, location } = person('AIP');
    await openHome(services);
    expect(screen.getByText('Tu registro está aquí cuando lo necesites.')).toBeTruthy();
    expect(screen.queryByText(/luz/i)).toBeNull();
    expect(location.calls).toBe(0);
  });

  it('without network or a saved reading, the card says «Luz de hoy» and the home works', async () => {
    await openHome(person('PCT', { light: 'fails' }).services);
    await act(async () => {});
    expect(screen.getByText('Luz de hoy')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Registrar' })).toBeTruthy();
  });

  it('«Sin síntomas» saves the day without opening the log, and «Deshacer» leaves it as it was', async () => {
    await openHome(person('AIP', { days: 11 }).services);
    expect(await screen.findByText('11 días registrados')).toBeTruthy();

    await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Sin síntomas' })));
    expect(screen.getByText('Registrado hoy.')).toBeTruthy();
    expect(screen.getByText('12 días registrados')).toBeTruthy();
    expect(screen.queryByText('Registro del día')).toBeNull();

    await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Deshacer' })));
    expect(screen.getByText('11 días registrados')).toBeTruthy();
    expect(screen.queryByText('Registrado hoy.')).toBeNull();
    expect(screen.getByRole('button', { name: 'Sin síntomas' })).toBeTruthy();
  });

  it('never counts days without symptoms or a streak', async () => {
    await openHome(person('AIP', { days: 30, withoutSymptoms: 20 }).services);
    expect(await screen.findByText('30 días registrados')).toBeTruthy();
    expect(screen.queryByText(/20/)).toBeNull();
    expect(screen.queryByText(/racha|sin crisis|días sin síntomas/i)).toBeNull();
  });

  it('already logged today: «Registrado hoy.», no «Sin síntomas», and «Registrar» opens the log to change it', async () => {
    await openHome(person('AIP', { today: true }).services);
    expect(await screen.findByText('Registrado hoy.')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Sin síntomas' })).toBeNull();
    await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Registrar' })));
    expect(screen.getByText('Registro del día')).toBeTruthy();
  });

  it('a person with VP opens «Luz del día» from quick access and comes back home', async () => {
    await openHome(person('VP').services);
    expect(screen.getByText('Accesos rápidos')).toBeTruthy();
    await act(async () => fireEvent.press(screen.getByRole('button', { name: /Luz del día/ })));
    expect(await screen.findByText('Índice UV 7 · Alto hoy')).toBeTruthy();

    await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Volver' })));
    expect(await screen.findByText('Buenos días, Ana.')).toBeTruthy();
  });

  it.each<PorphyriaType>(['ADP', 'hepatic-general'])('a person with %s never sees «Luz del día»', async (type) => {
    await openHome(person(type).services);
    expect(screen.queryByText('Luz del día')).toBeNull();
    expect(screen.queryByText('Accesos rápidos')).toBeNull();
  });
});
