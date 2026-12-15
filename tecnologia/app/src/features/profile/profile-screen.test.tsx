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
  // In Perfil, «Mi salud» starts folded (decision 18 of v1-resto-de-pantallas): open it, as the person does.
  if (String(name) === String(/Perfil/)) await act(async () => fireEvent.press(screen.getByRole('button', { name: /^Mi salud\. / })));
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
  services.localDb.observeDoc<PatientProfile>(
    `patients/${UID}`,
    (p) => (profile = p),
    () => {},
  )();
  return profile;
}

const tap = async (role: 'button' | 'radio', name: string) => act(async () => fireEvent.press(screen.getAllByRole(role, { name }).at(-1)!));

// «Cambiar» → the type → «Continuar» → what to do with what was logged → «Cambiar tipo» (or «Borrar todo» and the dialog).
async function changeTo(label: string, records?: string) {
  await tap('button', 'Cambiar');
  await tap('radio', label);
  await tap('button', 'Continuar');
  if (records) await tap('radio', records);
  if (records === 'Borrar todo y empezar de cero') {
    await tap('button', 'Borrar todo');
    await tap('button', 'Borrar todo'); // the dialog's
  } else await tap('button', 'Cambiar tipo');
}

// The radios of the sheet, without the three of «Apariencia» on the screen behind it.
const sheetRadios = () => screen.getAllByRole('radio').filter((r) => !['Sistema', 'Claro', 'Oscuro'].includes(r.props.accessibilityLabel));

describe('profile and care tabs', () => {
  it('Perfil shows her names and, in «Mi salud», the family without a diagnosis with «Cambiar»', async () => {
    await openTab(ana().services, /Perfil/);
    expect(screen.getByLabelText(/^Sobre mí\. Ana /)).toBeTruthy();
    expect(screen.getByLabelText(/^Sobre mí\. Ana Quispe\./)).toBeTruthy();
    expect(screen.getByText('Porfiria cutánea, sin diagnóstico')).toBeTruthy();
    expect(screen.getByText('Sin diagnóstico')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Cambiar' })).toBeTruthy();
  });

  it('a diagnosed type shows its code and name', async () => {
    await openTab(createMemoryServices({ type: 'PCT', clock }), /Perfil/);
    expect(screen.getByText('PCT · Porfiria cutánea tarda')).toBeTruthy();
  });

  it('«Cerrar sesión» goes back to sign-in and the tabs are out of reach; the data stays', async () => {
    const { services } = ana();
    await openTab(services, /Perfil/);
    await act(async () => fireEvent.press(screen.getByRole('button', { name: /^App y cuenta\. / })));
    await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Cerrar sesión' })));
    expect(screen.getByText('Entrar a PorphyApp')).toBeTruthy();
    expect(screen.queryByLabelText(/^Sobre mí\. Ana /)).toBeNull();

    await act(() => services.session.signInWithGoogle());
    expect(await screen.findByText('Buenos días, Ana.')).toBeTruthy();
  });

  it('Cuidados opens the treatments', async () => {
    await openTab(ana().services, /Cuidados/);
    expect(screen.getByRole('header', { name: 'Cuidados' })).toBeTruthy();
    expect(screen.getByText('Aún no tienes tratamientos.')).toBeTruthy();
  });
});

describe('changing the type from Perfil', () => {
  it('step 1 lists the eleven profiles by full name in three groups, and «Continuar» waits for another type', async () => {
    await openTab(ana().services, /Perfil/);
    await tap('button', 'Cambiar');
    expect(screen.getByText('Cambiar tu tipo')).toBeTruthy();
    expect(screen.getByText('Paso 1 de 2 · Elige el nuevo tipo')).toBeTruthy();
    for (const group of ['Con diagnóstico · agudas', 'Con diagnóstico · cutáneas', 'Sin diagnóstico']) expect(screen.getAllByText(group).length).toBeGreaterThan(0);
    expect(sheetRadios()).toHaveLength(11);
    expect(screen.getByRole('radio', { name: 'ADP · Porfiria por déficit de ALA deshidratasa' })).toBeTruthy();
    expect(screen.getByRole('radio', { name: 'Porfiria cutánea, sin diagnóstico' }).props.accessibilityState.selected).toBe(true);
    expect(screen.queryByText('¿Qué hacemos con lo que ya anotaste?')).toBeNull();
    // «No cambia nada»: with her own type marked, «Continuar» is off and «Cancelar» closes without changes.
    expect(screen.getByRole('button', { name: 'Continuar' }).props.accessibilityState.disabled).toBe(true);
    await tap('button', 'Cancelar');
    expect(screen.queryByText('Cambiar tu tipo')).toBeNull();
    expect(screen.getByText('Porfiria cutánea, sin diagnóstico')).toBeTruthy();
  });

  it('«La pregunta se ve en su propio paso»: the new type with «Cambiar», the three answers and «Cambiar tipo»', async () => {
    await openTab(ana().services, /Perfil/);
    await tap('button', 'Cambiar');
    await tap('radio', 'VP · Porfiria variegata');
    await tap('button', 'Continuar');
    expect(screen.getByText('Paso 2 de 2')).toBeTruthy();
    expect(screen.getByLabelText('Nuevo tipo: VP · Porfiria variegata')).toBeTruthy();
    expect(screen.getByText('¿Qué hacemos con lo que ya anotaste?')).toBeTruthy();
    expect(sheetRadios()).toHaveLength(3);
    expect(screen.getByRole('radio', { name: 'Conservar todo' }).props.accessibilityState.selected).toBe(true);
    expect(screen.getByText('Tus días, síntomas y lesiones quedan como están.')).toBeTruthy();
    expect(screen.getByText('Se borran los síntomas de ese tipo. Tu ánimo, las marcas, los síntomas que agregaste tú y tus lesiones se quedan.')).toBeTruthy();
    expect(screen.getByText('Tus días, tus lesiones con sus fotos y los síntomas que agregaste tú. No se puede deshacer.')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Cambiar tipo' })).toBeTruthy();
    // «Borrar todo y empezar de cero» turns the main button into «Borrar todo».
    await tap('radio', 'Borrar todo y empezar de cero');
    expect(screen.queryByRole('button', { name: 'Cambiar tipo' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Borrar todo' })).toBeTruthy();
    // «Cambiar» and «Atrás» go back to the list, with VP still marked.
    await tap('button', 'Cambiar el nuevo tipo');
    expect(screen.getByRole('radio', { name: 'VP · Porfiria variegata' }).props.accessibilityState.selected).toBe(true);
    await tap('button', 'Continuar');
    await tap('button', 'Atrás');
    expect(screen.getByText('Paso 1 de 2 · Elige el nuevo tipo')).toBeTruthy();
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
    expect(screen.getByText('Luz del día')).toBeTruthy();
    // Today is the 13th: the 12 days stayed.
    await act(async () => fireEvent.press(await screen.findByRole('button', { name: 'Sin síntomas' })));
    expect(await screen.findByText('13 días registrados')).toBeTruthy();
  });

  it('a person with PCT passes to AIP: the light leaves home and the location is not asked again', async () => {
    const { services, location } = ana('PCT');
    await openTab(services, /Perfil/);
    await changeTo('AIP · Porfiria aguda intermitente');
    expect(screen.getByText('Tipo cambiado · lo anotado se queda')).toBeTruthy();
    const calls = location.calls;

    await act(async () => fireEvent.press(screen.getByRole('button', { name: /Inicio/ })));
    expect(await screen.findByText('¿Registramos tu día?')).toBeTruthy();
    expect(screen.queryByText('Luz del día')).toBeNull();
    expect(location.calls).toBe(calls);
  });

  it('«Borrar solo lo de tu tipo anterior» takes the old fields and keeps the mood and her own symptom', async () => {
    const { services } = ana('EPP');
    services.localDb.seed(`patients/${UID}/fields/own-1`, { code: 'own-1', label: 'Dolor en el pecho', kind: 'scale', block: 'symptoms', onlyDay: null, archived: false, createdAt: 1 });
    services.localDb.seed(`patients/${UID}/days/2026-12-02`, {
      entryDate: '2026-12-02',
      symptoms: 'some',
      values: { 'burn-intensity': 5, 'own-1': 3 },
      mood: 4,
      erVisit: false,
      hospitalStay: false,
      updatedAt: 1,
      deviceId: 'd',
    });
    await openTab(services, /Perfil/);
    await changeTo('AIP · Porfiria aguda intermitente', 'Borrar solo lo de tu tipo anterior');
    expect(screen.getByText('Tipo cambiado · se borró lo del tipo anterior')).toBeTruthy();
    let day: { values: Record<string, unknown>; mood: number | null } | null = null;
    services.localDb.observeDoc<{ values: Record<string, unknown>; mood: number | null }>(
      `patients/${UID}/days/2026-12-02`,
      (d) => (day = d),
      () => {},
    )();
    expect(day).toMatchObject({ values: { 'own-1': 3 }, mood: 4 });
  });

  it('«Borrar todo» asks first, then leaves 0 days on the home and takes her own «Mareo»', async () => {
    const { services } = ana('CEP', 12);
    services.localDb.seed(`patients/${UID}/fields/own-1`, { code: 'own-1', label: 'Mareo', kind: 'yes-no', block: 'symptoms', onlyDay: null, archived: false, createdAt: 1 });
    await openTab(services, /Perfil/);
    await tap('button', 'Cambiar');
    await tap('radio', 'HEP · Porfiria hepatoeritropoyética');
    await tap('button', 'Continuar');
    await tap('radio', 'Borrar todo y empezar de cero');
    await tap('button', 'Borrar todo');
    expect(screen.getByText('¿Borrar todo?')).toBeTruthy();
    expect(screen.getByText('Se borrarán tus días, tus lesiones con sus fotos y los síntomas que agregaste tú. No se puede deshacer.')).toBeTruthy();
    await tap('button', 'Borrar todo'); // the dialog's
    expect(screen.getByText('Tipo cambiado · se borró lo anotado')).toBeTruthy();
    let fields = -1;
    services.localDb.observeCollection(
      `patients/${UID}/fields`,
      (docs) => (fields = docs.size),
      () => {},
    )();
    expect(fields).toBe(0);
    await act(async () => fireEvent.press(screen.getByRole('button', { name: /Inicio/ })));
    // The count starts again: today is day 1.
    await act(async () => fireEvent.press(await screen.findByRole('button', { name: 'Sin síntomas' })));
    expect(await screen.findByText('1 día registrado')).toBeTruthy();
  });

  it('«Se arrepiente de borrar todo»: «Cancelar» in the dialog goes back to step 2 and nothing changes', async () => {
    const { services } = ana('CEP', 12);
    await openTab(services, /Perfil/);
    await tap('button', 'Cambiar');
    await tap('radio', 'HEP · Porfiria hepatoeritropoyética');
    await tap('button', 'Continuar');
    await tap('radio', 'Borrar todo y empezar de cero');
    await tap('button', 'Borrar todo');
    await tap('button', 'Cancelar');
    expect(screen.queryByText('¿Borrar todo?')).toBeNull();
    expect(screen.getByText('Paso 2 de 2')).toBeTruthy();
    expect(savedProfile(services)?.porphyria).toMatchObject({ type: 'CEP' });
    let days = -1;
    services.localDb.observeCollection(
      `patients/${UID}/days`,
      (docs) => (days = docs.size),
      () => {},
    )();
    expect(days).toBe(12);
  });

  it('the notice leaves by itself, and Perfil shows only the type when she comes back', async () => {
    await openTab(ana('PCT').services, /Perfil/);
    await changeTo('EPP · Protoporfiria eritropoyética');
    expect(screen.queryByText(/Luz del día/)).toBeNull();
    await act(async () => jest.advanceTimersByTime(2700)); // renderRouter runs on fake timers
    expect(screen.queryByText(/Tipo cambiado/)).toBeNull();
    await act(async () => fireEvent.press(screen.getByRole('button', { name: /Inicio/ })));
    await act(async () => fireEvent.press(screen.getByRole('button', { name: /Perfil/ })));
    // Back in Perfil, the panels are folded again; the summary already says the new type.
    expect(screen.getByRole('button', { name: /^Mi salud\. EPP/, expanded: false })).toBeTruthy();
    await act(async () => fireEvent.press(screen.getByRole('button', { name: /^Mi salud\. / })));
    expect(screen.getByText('EPP · Protoporfiria eritropoyética')).toBeTruthy();
    expect(screen.queryByText(/Tipo cambiado|Listo, actualizamos/)).toBeNull();
  });
});
