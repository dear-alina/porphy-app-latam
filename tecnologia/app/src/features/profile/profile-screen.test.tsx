import { act, fireEvent, screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import { Text } from 'react-native';
import AppTabs from '@/app/(app)/_layout';
import CareRoute from '@/app/(app)/care';
import HomeRoute from '@/app/(app)/home';
import ProfileRoute from '@/app/(app)/profile';
import { RootNavigator } from '@/app/_layout';
import Index from '@/app/index';
import { createMemoryLocation } from '@/platform/location.memory';
import { ServicesProvider } from '@/platform/services';
import { createMemoryServices, syntheticProfile, type MemoryServices } from '@/platform/services.memory';
import type { PatientProfile, PorphyriaType } from '@/shared/domain/profile';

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
    '(app)/care': CareRoute,
    '(app)/profile': ProfileRoute,
    'sign-in': label('Entrar a PorphyApp'),
  };
}

// Opens the app and taps a tab, as the person does.
async function openTab(services: MemoryServices, name: RegExp) {
  await renderRouter(routes(services), { initialUrl: '/' });
  await act(async () => fireEvent.press(await screen.findByRole('button', { name })));
}

// Ana, with `days` days logged in November.
function ana(type: PorphyriaType = 'cutaneous-general', days = 0) {
  const location = createMemoryLocation();
  const services = createMemoryServices({ type, clock, location });
  services.localDb.seed(`patients/${UID}`, { ...syntheticProfile(type), givenNames: 'Ana', familyNames: 'Quispe' });
  for (let i = 1; i <= days; i++) {
    const date = new Date(2026, 10, i).toISOString().slice(0, 10);
    services.localDb.seed(`patients/${UID}/days/${date}`, { entryDate: date, symptoms: 'none', values: {}, mood: null, erVisit: false, hospitalStay: false, updatedAt: 1, deviceId: 'd' });
  }
  return { services, location };
}

function savedProfile(services: MemoryServices): PatientProfile | null {
  let profile: PatientProfile | null = null;
  services.localDb.observeDoc<PatientProfile>(`patients/${UID}`, (p) => (profile = p), () => {})();
  return profile;
}

async function changeTo(label: string, records?: string) {
  await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Cambiar' })));
  await act(async () => fireEvent.press(screen.getByRole('radio', { name: label })));
  if (records) await act(async () => fireEvent.press(screen.getByRole('radio', { name: records })));
  await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Confirmar' })));
}

describe('profile and care tabs', () => {
  it('Perfil shows the name and, in the type card, the family without a diagnosis with «Cambiar»', async () => {
    await openTab(ana().services, /Perfil/);
    expect(screen.getByText('Ana Quispe')).toBeTruthy();
    expect(screen.getByText('Tu tipo de porfiria')).toBeTruthy();
    expect(screen.getByText('Porfiria cutánea, sin diagnóstico')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Cambiar' })).toBeTruthy();
  });

  it('a diagnosed type shows its code and name', async () => {
    await openTab(createMemoryServices({ type: 'PCT', clock }), /Perfil/);
    expect(screen.getByText('PCT · Porfiria cutánea tarda')).toBeTruthy();
  });

  it('«Cerrar sesión» goes back to sign-in and the tabs are out of reach; the data stays', async () => {
    const { services } = ana();
    await openTab(services, /Perfil/);
    await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Cerrar sesión' })));
    expect(screen.getByText('Entrar a PorphyApp')).toBeTruthy();
    expect(screen.queryByText('Ana Quispe')).toBeNull();

    await act(() => services.session.signInWithGoogle());
    expect(await screen.findByText('Buenos días, Ana.')).toBeTruthy();
  });

  it('Cuidados says what it is for', async () => {
    await openTab(ana().services, /Cuidados/);
    expect(screen.getByRole('header', { name: 'Cuidados' })).toBeTruthy();
    expect(screen.getByText('Aquí vas a tener tus tratamientos y recordatorios.')).toBeTruthy();
  });
});

describe('changing the type from Perfil', () => {
  it('the sheet has the groups, the question with «Conservar todo» marked, and «Confirmar» waits for another type', async () => {
    await openTab(ana().services, /Perfil/);
    await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Cambiar' })));
    expect(screen.getByText('Cambiar tu tipo')).toBeTruthy();
    expect(screen.getByText('Cambiar el tipo cambia lo que ves en el Registro y en la Luz del día.')).toBeTruthy();
    expect(screen.getByText('¿Qué hacemos con lo que ya anotaste?')).toBeTruthy();
    expect(screen.getByRole('radio', { name: 'Conservar todo' }).props.accessibilityState.selected).toBe(true);
    expect(screen.getByText('Días, lesiones con sus fotos y lo anotado en tus síntomas propios. No se puede deshacer.')).toBeTruthy();
    for (const group of ['Agudas', 'Cutáneas', 'Sin diagnóstico']) expect(screen.getByText(group)).toBeTruthy();
    for (const chip of ['AIP', 'VP', 'HCP', 'ADP', 'PCT', 'CEP', 'HEP', 'EPP', 'XLP', 'Aguda', 'Cutánea']) expect(screen.getByText(chip)).toBeTruthy();
    expect(screen.getAllByText('Porfiria cutánea, sin diagnóstico')).toHaveLength(2); // the card, and the name under the chips
    await act(async () => fireEvent.press(screen.getByRole('radio', { name: 'VP · Porfiria variegata' })));
    expect(screen.getByText('VP · Porfiria variegata')).toBeTruthy();
    await act(async () => fireEvent.press(screen.getByRole('radio', { name: 'Porfiria cutánea, sin diagnóstico' })));
    expect(screen.getAllByRole('radio')).toHaveLength(14); // eleven types and the three answers
    expect(screen.getByRole('radio', { name: 'Porfiria cutánea, sin diagnóstico' }).props.accessibilityState.selected).toBe(true);
    expect(screen.getByRole('button', { name: 'Confirmar' }).props.accessibilityState.disabled).toBe(true);

    await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Cancelar' })));
    expect(screen.queryByText('Cambiar tu tipo')).toBeNull();
    expect(screen.getByText('Porfiria cutánea, sin diagnóstico')).toBeTruthy();
    expect(screen.queryByText('Listo, actualizamos tu tipo.')).toBeNull();
  });

  it('Ana passes to PCT: the card, the saved profile and the type change; the light and her 12 days stay', async () => {
    const { services } = ana('cutaneous-general', 12);
    await openTab(services, /Perfil/);
    await changeTo('PCT · Porfiria cutánea tarda');

    expect(screen.getByText('PCT · Porfiria cutánea tarda')).toBeTruthy();
    expect(screen.getByText('Tipo cambiado · lo anotado se queda')).toBeTruthy();
    expect(screen.queryByText(/La Luz del día aparece/)).toBeNull();
    expect(savedProfile(services)?.porphyria).toEqual({ diagnosed: true, type: 'PCT', year: null, tests: [] });
    expect(savedProfile(services)?.givenNames).toBe('Ana');
    expect(services.keyValue.get('profile.type')).toBe('PCT');

    await act(async () => fireEvent.press(screen.getByRole('button', { name: /Inicio/ })));
    expect(await screen.findByText('12 días registrados')).toBeTruthy();
    expect(screen.getByText('Luz del día')).toBeTruthy();
  });

  it('a person with PCT passes to AIP: the light leaves home and the location is not asked again', async () => {
    const { services, location } = ana('PCT');
    await openTab(services, /Perfil/);
    await changeTo('AIP · Porfiria aguda intermitente');
    expect(screen.getByText('Tipo cambiado · lo anotado se queda')).toBeTruthy();
    const calls = location.calls;

    await act(async () => fireEvent.press(screen.getByRole('button', { name: /Inicio/ })));
    expect(await screen.findByText('Tu registro está aquí cuando lo necesites.')).toBeTruthy();
    expect(screen.queryByText('Luz del día')).toBeNull();
    expect(location.calls).toBe(calls);
  });

  it('passing to EPP confirms only that the type was updated', async () => {
    await openTab(ana('PCT').services, /Perfil/);
    await changeTo('EPP · Protoporfiria eritropoyética');
    expect(screen.getByText('EPP · Protoporfiria eritropoyética')).toBeTruthy();
    expect(screen.getByText('Tipo cambiado · lo anotado se queda')).toBeTruthy();
    expect(screen.queryByText(/Luz del día/)).toBeNull();
  });

  it('«Borrar solo lo del tipo anterior» takes the old fields and keeps the mood', async () => {
    const { services } = ana('EPP');
    services.localDb.seed(`patients/${UID}/days/2026-12-02`, { entryDate: '2026-12-02', symptoms: 'some', values: { 'burn-intensity': 5 }, mood: 4, erVisit: false, hospitalStay: false, updatedAt: 1, deviceId: 'd' });
    await openTab(services, /Perfil/);
    await changeTo('AIP · Porfiria aguda intermitente', 'Borrar solo lo del tipo anterior');
    expect(screen.getByText('Tipo cambiado · se borró lo del tipo anterior')).toBeTruthy();
    let day: { values: Record<string, unknown>; mood: number | null } | null = null;
    services.localDb.observeDoc<{ values: Record<string, unknown>; mood: number | null }>(`patients/${UID}/days/2026-12-02`, (d) => (day = d), () => {})();
    expect(day).toMatchObject({ values: {}, mood: 4 });
  });

  it('«Borrar todo» leaves 0 days on the home', async () => {
    const { services } = ana('cutaneous-general', 12);
    await openTab(services, /Perfil/);
    await changeTo('PCT · Porfiria cutánea tarda', 'Borrar todo');
    expect(screen.getByText('Tipo cambiado · se borró lo anotado')).toBeTruthy();
    await act(async () => fireEvent.press(screen.getByRole('button', { name: /Inicio/ })));
    expect(await screen.findByText('0 días registrados')).toBeTruthy();
  });

  it('the notice leaves by itself, and Perfil shows only the type when she comes back', async () => {
    await openTab(ana('PCT').services, /Perfil/);
    await changeTo('EPP · Protoporfiria eritropoyética');
    await act(async () => jest.advanceTimersByTime(2700)); // renderRouter runs on fake timers
    expect(screen.queryByText(/Tipo cambiado/)).toBeNull();
    await act(async () => fireEvent.press(screen.getByRole('button', { name: /Inicio/ })));
    await act(async () => fireEvent.press(screen.getByRole('button', { name: /Perfil/ })));
    expect(screen.getByText('EPP · Protoporfiria eritropoyética')).toBeTruthy();
    expect(screen.queryByText(/Tipo cambiado|Listo, actualizamos/)).toBeNull();
  });
});
