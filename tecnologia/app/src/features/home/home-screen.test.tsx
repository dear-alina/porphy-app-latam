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
const at = (hour: number) => ({ now: () => new Date(2026, 11, 4, hour, 0).getTime() }); // Friday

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
    'emergency-card': label('Pantalla de la tarjeta'),
    drugs: label('Pantalla de fármacos'),
    community: label('Pantalla de la comunidad'),
    'my-porphyria': label('Pantalla de mi porfiria'),
  };
}

// `days`: how many days are already logged before today, and how many of them without symptoms.
function person(type: PorphyriaType, opts: { light?: MemoryLightMode; days?: number; withoutSymptoms?: number; today?: object; hour?: number } = {}) {
  const clock = at(opts.hour ?? 9);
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
    services.localDb.seed(`patients/${UID}/days/2026-12-04`, {
      entryDate: '2026-12-04',
      symptoms: 'some',
      values: { fatigue: 3 },
      mood: null,
      erVisit: false,
      hospitalStay: false,
      updatedAt: 1,
      deviceId: 'd',
      ...opts.today,
    });
  }
  return { services, location };
}

const press = (role: 'button' | 'link', name: string) => act(async () => fireEvent.press(screen.getByRole(role, { name })));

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

  it('a person with AIP without treatments: «Próximo», «Añade un tratamiento», never the light, and it opens «Cuidados»', async () => {
    const { services, location } = person('AIP');
    await openHome(services);
    expect(screen.getByText('Próximo')).toBeTruthy();
    expect(screen.queryByText(/luz/i)).toBeNull();
    expect(location.calls).toBe(0);
    await press('link', 'Añade un tratamiento');
    expect(screen.getByText('Pantalla de cuidados')).toBeTruthy();
  });

  it('the next treatment, and the day of the dose its button; «Cambiar» asks again', async () => {
    const monthly = {
      id: 'tx-1',
      name: 'Givlaari',
      kind: 'medicine',
      dose: null,
      route: null,
      forCondition: null,
      status: 'active',
      startedOn: '2026-11-01',
      stoppedOn: null,
      remind: true,
      instructions: '',
      askedStillTakingAt: null,
      createdAt: 1,
    };
    const { services } = person('AIP');
    services.localDb.seed(`patients/${UID}/treatments/tx-1`, { ...monthly, schedule: { mode: 'every', every: 1, unit: 'weeks', lastTime: '2026-11-30T09:00' } });
    await openHome(services);
    expect(screen.getByText('Próximo')).toBeTruthy();
    expect(screen.getByText('Givlaari el lunes')).toBeTruthy();

    await act(async () => services.localDb.seed(`patients/${UID}/treatments/tx-1`, { ...monthly, schedule: { mode: 'every', every: 1, unit: 'weeks', lastTime: '2026-11-27T09:00' } }));
    expect(screen.getByText('Givlaari hoy')).toBeTruthy();
    await press('button', 'Sí, lo tomé');
    expect(screen.getByText('Tomado hoy')).toBeTruthy();
    expect(services.localDb.peek(`patients/${UID}/treatments/tx-1/doses/2026-12-04_0900`)).toMatchObject({ answer: 'yes', time: '09:00' });
    await press('button', 'Cambiar la toma de Givlaari');
    expect(screen.getByRole('button', { name: 'Sí, lo tomé' })).toBeTruthy();
  });

  it('without network or a saved reading, the card says «Luz de hoy» and the home works', async () => {
    await openHome(person('PCT', { light: 'fails' }).services);
    await act(async () => {});
    expect(screen.getByText('Luz de hoy')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Registrar' })).toBeTruthy();
  });

  it('«Sin síntomas» saves the day without opening the log, and «Deshacer» leaves it as it was', async () => {
    await openHome(person('AIP', { days: 11 }).services);
    expect(screen.getByText('¿Registramos tu día?')).toBeTruthy();
    expect(screen.getByTestId('stage-day-point')).toBeTruthy();

    await press('button', 'Sin síntomas');
    expect(screen.getByTestId('stage-day-hug')).toBeTruthy();
    expect(screen.getByText('Registrado hoy.')).toBeTruthy();
    expect(screen.getByText('Sin síntomas')).toBeTruthy();
    expect(screen.getByText('12 días registrados')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Añadir síntomas' })).toBeTruthy();
    expect(screen.queryByText('Registro del día')).toBeNull();

    await press('button', 'Deshacer');
    expect(screen.getByText('¿Registramos tu día?')).toBeTruthy();
    expect(screen.queryByText('Registrado hoy.')).toBeNull();
    await press('button', 'Sin síntomas');
    expect(screen.getByText('12 días registrados')).toBeTruthy(); // the total went back to 11
  });

  it('never counts days without symptoms or a streak', async () => {
    await openHome(person('AIP', { days: 29, withoutSymptoms: 20, today: {} }).services);
    expect(await screen.findByText('30 días registrados')).toBeTruthy();
    expect(screen.queryByText(/20/)).toBeNull();
    expect(screen.queryByText(/racha|sin crisis|días sin síntomas/i)).toBeNull();
  });

  it('already logged today: the symptoms by name, and «Editar el registro de hoy» opens the log', async () => {
    await openHome(person('AIP', { today: { values: { 'abdominal-pain': 7 } } }).services);
    expect(await screen.findByText('Registrado hoy.')).toBeTruthy();
    expect(screen.getByTestId('stage-day-curious')).toBeTruthy();
    expect(screen.getByText('Dolor abdominal 7')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Sin síntomas' })).toBeNull();
    await press('button', 'Editar el registro de hoy');
    expect(screen.getByText('Registro del día')).toBeTruthy();
  });

  it('at night, the indigo sky and Porphy curious', async () => {
    await openHome(person('AIP', { hour: 20 }).services);
    expect(screen.getByTestId('stage-night-curious')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Registrar' })).toBeTruthy();
  });

  describe('the emergency card’s row', () => {
    it('on a normal day, under «Hoy», and it opens the card', async () => {
      await openHome(person('AIP', { today: { values: { 'abdominal-pain': 3 } } }).services);
      expect(screen.getByTestId('er-row')).toBeTruthy();
      expect(screen.queryByTestId('er-row-up')).toBeNull();
      await press('button', 'Tarjeta de urgencias. Úsala en una emergencia');
      expect(screen.getByText('Pantalla de la tarjeta')).toBeTruthy();
    });

    it.each([
      [{ values: { 'abdominal-pain': 7 } }, 'Registraste dolor 7 de 10 hoy.'],
      [{ erVisit: true }, 'Registraste emergencia hoy.'],
      [{ hospitalStay: true }, 'Registraste hospital hoy.'],
    ])('after a crisis it goes first: %j', async (today, text) => {
      await openHome(person('AIP', { today }).services);
      const order = screen.getAllByText(/^(Registraste .*|Registrado hoy\.)$/).map((n) => n.props.children);
      expect(order).toEqual([text, 'Registrado hoy.']);
      expect(screen.getByText('Muéstrala a quien te atienda.')).toBeTruthy();
      expect(screen.queryByTestId('er-row')).toBeNull();
    });
  });

  describe('quick access', () => {
    const titles = () => screen.getAllByText(/^(Consultar un fármaco|Luz del día|Comunidad|Mi porfiria)$/).map((n) => n.props.children);

    it.each<[PorphyriaType, string[]]>([
      ['VP', ['Consultar un fármaco', 'Luz del día', 'Comunidad', 'Mi porfiria']],
      ['EPP', ['Luz del día', 'Comunidad', 'Mi porfiria']],
      ['ADP', ['Consultar un fármaco', 'Comunidad', 'Mi porfiria']],
      ['hepatic-general', ['Consultar un fármaco', 'Comunidad', 'Mi porfiria']],
    ])('%s', async (type, expected) => {
      await openHome(person(type).services);
      expect(titles()).toEqual(expected);
    });

    it('a person with VP opens «Luz del día» and comes back home', async () => {
      await openHome(person('VP').services);
      await press('button', 'Luz del día. La luz de hoy en tu zona');
      expect(await screen.findByText('Hoy · cerca de Lima')).toBeTruthy();
      await press('button', 'Volver');
      expect(await screen.findByText('Buenos días, Ana.')).toBeTruthy();
    });

    it('with the community off, it is nowhere', async () => {
      const { services } = person('VP');
      services.localDb.seed('app-config/current', { features: { community: false } });
      await openHome(services);
      expect(titles()).toEqual(['Consultar un fármaco', 'Luz del día', 'Mi porfiria']);
    });
  });
});
