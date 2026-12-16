import { act, fireEvent, screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import { Text } from 'react-native';
import AppTabs from '@/app/(app)/_layout';
import HomeRoute from '@/app/(app)/home';
import ProfileRoute from '@/app/(app)/profile';
import { RootNavigator, ServicesThemeProvider } from '@/app/_layout';
import Index from '@/app/index';
import { ServicesProvider } from '@/platform/services';
import { createMemoryServices, SYNTHETIC_DEVICE, syntheticProfile, type MemoryServices } from '@/platform/services.memory';
import type { PatientProfile, PorphyriaType } from '@/shared/domain/profile';

// «App y cuenta» (specs account, photo-backup, appearance): what she decides about the app and the account.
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
          <ServicesThemeProvider>
            <RootNavigator />
          </ServicesThemeProvider>
        </ServicesProvider>
      );
    },
    index: Index,
    '(app)/_layout': AppTabs,
    '(app)/home': HomeRoute,
    '(app)/log': label('Registro del día'),
    '(app)/care': label('Cuidados'),
    '(app)/profile': ProfileRoute,
    'sign-in': label('Entrar a PorphyApp'),
  };
}

function ana(type: PorphyriaType = 'PCT', extra: Partial<PatientProfile> = {}, opts: { syncEnabled?: boolean } = {}) {
  const services = createMemoryServices({ type, clock, ...opts });
  services.localDb.goOnline();
  const base = syntheticProfile(type);
  const porphyria = base.porphyria.diagnosed ? { ...base.porphyria, year: 2019, tests: ['biochemical' as const] } : base.porphyria;
  services.localDb.seed(`patients/${UID}`, { ...base, givenNames: 'Ana', familyNames: 'Quispe', birthDate: '1990-03-07', porphyria, ...extra });
  return services;
}

async function openProfile(services: MemoryServices) {
  await renderRouter(routes(services), { initialUrl: '/' });
  await act(async () => fireEvent.press(await screen.findByRole('button', { name: /Perfil/ })));
  // «App y cuenta» opens by itself on every visit (decision 21 of v1-resto-de-pantallas).
  expect(screen.getByRole('button', { name: /^App y cuenta\. / }).props.accessibilityState.expanded).toBe(true);
}

function saved(services: MemoryServices): PatientProfile {
  let profile: PatientProfile | null = null;
  services.localDb.observeDoc<PatientProfile>(
    `patients/${UID}`,
    (p) => (profile = p),
    () => {},
  )();
  return profile!;
}

const press = async (name: string | RegExp, role: 'button' | 'radio' | 'menuitem' = 'button') => act(async () => fireEvent.press(screen.getAllByRole(role, { name }).at(-1)!));

const switchOf = (name: string) => screen.getByRole('switch', { name });
const checked = (name: string) => switchOf(name).props.accessibilityState.checked;
const toggle = async (name: string) => act(async () => fireEvent.press(switchOf(name)));
const lesionWithPhotos = (services: MemoryServices, ids: string[]) => {
  for (const id of ids) void services.camera.files.put(id, new Uint8Array([1, 2, 3]));
  services.localDb.seed(`patients/${UID}/lesions/les-1`, {
    id: 'les-1',
    startDate: '2026-12-01',
    place: 'hands',
    cause: 'sun',
    signs: [],
    followUps: {},
    photos: ids.map((id) => ({ id, date: '2026-12-01' })),
    closedDate: null,
    hours: null,
    deletedAt: null,
    createdAt: 1,
  });
};

describe('Apariencia', () => {
  it('changing the option changes the theme at once', async () => {
    const services = ana();
    await openProfile(services);
    const background = () => screen.getByRole('header', { name: 'Mi perfil' }).props.style;
    const before = JSON.stringify(background());
    expect(screen.getByRole('radio', { name: 'Sistema' }).props.accessibilityState.checked).toBe(true);
    await press('Oscuro', 'radio');
    expect(services.keyValue.get('appearance')).toBe('dark');
    expect(screen.getByRole('radio', { name: 'Oscuro' }).props.accessibilityState.checked).toBe(true);
    expect(JSON.stringify(background())).not.toBe(before);
  });
});

describe('Copia en la nube', () => {
  it('Enciende la copia tarde: the authorization with its date first, the days go up, «Encendida · al día»', async () => {
    const services = ana('PCT', {}, { syncEnabled: false });
    for (let d = 1; d <= 10; d += 1) services.localDb.set(`patients/${UID}/days/2026-11-${String(d).padStart(2, '0')}`, { date: d });
    await openProfile(services);
    expect(checked('Copia en la nube')).toBe(false);
    expect(screen.getByText('Apagada · tus datos están solo en este celular')).toBeTruthy();
    expect(services.localDb.uploaded).toBe(0);
    await toggle('Copia en la nube');
    expect(saved(services).cloudCopyAuthorizedAt).toBe(clock.now());
    expect(services.localDb.uploaded).toBeGreaterThanOrEqual(10);
    expect(checked('Copia en la nube')).toBe(true);
    expect(screen.getByText('Encendida · al día')).toBeTruthy();
  });

  it('«Dejarla» keeps it on', async () => {
    const services = ana();
    await openProfile(services);
    await toggle('Copia en la nube');
    expect(screen.getByText('¿Apagar la copia?')).toBeTruthy();
    expect(screen.getByText('Lo que ya subió se queda en la nube. Lo nuevo se guarda solo en este celular.')).toBeTruthy();
    await press('Dejarla');
    expect(checked('Copia en la nube')).toBe(true);
    expect(services.cloudSync.isEnabled()).toBe(true);
  });

  it('Apaga la copia: what is saved afterwards does not leave the phone', async () => {
    const services = ana();
    await openProfile(services);
    await toggle('Copia en la nube');
    await press('Apagar');
    expect(checked('Copia en la nube')).toBe(false);
    const before = services.localDb.uploaded;
    await act(async () => void services.localDb.set(`patients/${UID}/notes/after`, { text: 'después' }));
    expect(services.localDb.uploaded).toBe(before);
  });
});

describe('Fotos en la nube', () => {
  it('without the copy of the data it cannot be turned on', async () => {
    await openProfile(ana('PCT', {}, { syncEnabled: false }));
    expect(switchOf('Fotos en la nube').props.accessibilityState.disabled).toBe(true);
    expect(screen.getByText('Primero enciende la copia en la nube.')).toBeTruthy();
  });

  it('Da el consentimiento: version and date saved, the switch on, the 3 photos go up encrypted', async () => {
    const services = ana();
    lesionWithPhotos(services, ['p1', 'p2', 'p3']);
    await openProfile(services);
    expect(screen.getByText('Apagado · tus fotos están solo en este celular. Si cambias de celular, no vienen contigo.')).toBeTruthy();
    await toggle('Fotos en la nube');
    expect(checked('Fotos en la nube')).toBe(false); // only «Acepto» turns it on
    await press('Acepto');
    expect(saved(services).photoConsent).toEqual({ version: expect.any(String), at: clock.now() });
    expect(checked('Fotos en la nube')).toBe(true);
    expect([...services.photoBackup.cloud.keys()].sort()).toEqual(['p1', 'p2', 'p3']);
    expect(services.photoBackup.cloud.get('p1')).not.toEqual(new Uint8Array([1, 2, 3]));
    expect(services.keyValue.get('photos.pending')).toEqual([]);
  });

  it('Ahora no: the switch stays off and no consent is saved', async () => {
    const services = ana();
    await openProfile(services);
    await toggle('Fotos en la nube');
    await press('Ahora no');
    expect(checked('Fotos en la nube')).toBe(false);
    expect(saved(services).photoConsent).toBeUndefined();
  });

  it('without connection the photos wait in photos.pending, and go up when the connection is back', async () => {
    const services = ana();
    lesionWithPhotos(services, ['p1']);
    services.photoBackup.goOffline();
    await openProfile(services);
    await toggle('Fotos en la nube');
    await press('Acepto');
    expect(services.photoBackup.cloud.size).toBe(0);
    expect(services.keyValue.get('photos.pending')).toEqual([{ op: 'upload', id: 'p1' }]);
    services.photoBackup.goOnline();
    await act(async () => services.localDb.goOffline());
    await act(async () => void services.localDb.set(`patients/${UID}/notes/x`, { text: 'x' }));
    await act(async () => services.localDb.goOnline());
    expect([...services.photoBackup.cloud.keys()]).toEqual(['p1']);
  });

  it('Revoca: the copies go from the cloud, the photos stay on the phone', async () => {
    const services = ana('PCT', { photoConsent: { version: 'v', at: 1 } });
    lesionWithPhotos(services, ['p1', 'p2', 'p3', 'p4', 'p5']);
    await openProfile(services);
    expect(checked('Fotos en la nube')).toBe(true);
    // The 5 photos already went up with the consent.
    await act(async () => {
      await services.photoBackup.ensureKey();
      for (const id of ['p1', 'p2', 'p3', 'p4', 'p5']) await services.photoBackup.upload(id);
    });
    expect(services.photoBackup.cloud.size).toBe(5);
    await toggle('Fotos en la nube');
    expect(screen.getByText('¿Borrar las fotos de la nube?')).toBeTruthy();
    await press('Borrar de la nube');
    expect(services.photoBackup.cloud.size).toBe(0);
    expect(services.photoBackup.hasKey).toBe(false);
    expect(typeof saved(services).photoConsentRevokedAt).toBe('number');
    expect(checked('Fotos en la nube')).toBe(false);
    expect(services.camera.stored.size).toBe(5);
  });
});

describe('Celulares', () => {
  const withOldPhone = () => {
    const services = ana();
    services.devices.seed({ id: 'old', name: 'motorola moto g54', lastActiveAt: new Date(2026, 7, 30, 10).getTime() });
    return services;
  };

  it('lists this phone first and the other with its last activity', async () => {
    await openProfile(withOldPhone());
    expect(screen.getByLabelText(/, Este celular$/)).toBeTruthy();
    expect(screen.getByLabelText('motorola moto g54, Activo por última vez el 30 ago')).toBeTruthy();
    expect(screen.getAllByRole('button', { name: /^Cerrar sesión en / })).toHaveLength(1);
  });

  it('Cierra el celular perdido: confirmed, it leaves the list', async () => {
    const services = withOldPhone();
    await openProfile(services);
    await press('Cerrar sesión en motorola moto g54');
    expect(screen.getByText('¿Cerrar la sesión en ese celular?')).toBeTruthy();
    expect(screen.getByText('Se cerrará la próxima vez que se abra con conexión, y se borrarán los datos que tiene.')).toBeTruthy();
    await press('Cerrar sesión');
    expect(services.account.closedTargets).toEqual(['old']);
    expect(screen.queryByLabelText(/^motorola moto g54/)).toBeNull();
    expect(screen.queryByText('Sesión cerrada')).toBeNull();
  });

  it('Sin conexión: the notice with «Reintentar», and nothing changes', async () => {
    const services = withOldPhone();
    await openProfile(services);
    services.account.failNext('offline');
    await press('Cerrar sesión en motorola moto g54');
    await press('Cerrar sesión');
    expect(screen.getByText('Necesitas conexión para cerrar la sesión en otro celular.')).toBeTruthy();
    expect(screen.getByLabelText('motorola moto g54, Activo por última vez el 30 ago')).toBeTruthy();
    await press('Reintentar');
    expect(services.account.closedTargets).toEqual(['old']);
  });

  it('Vuelve a entrar en el mismo celular: its closed record is not listed, so it shows once', async () => {
    const services = ana();
    services.devices.seed({ id: 'before', name: 'Redmi 23100RN82L', lastActiveAt: new Date(2026, 11, 3, 10).getTime(), closed: true });
    await openProfile(services);
    expect(screen.getByLabelText(/, Este celular$/)).toBeTruthy();
    expect(screen.queryByLabelText(/^Redmi 23100RN82L/)).toBeNull();
    expect(screen.queryByText('Sesión cerrada')).toBeNull();
  });

  it('this phone registers when the app opens, and empties itself when closed from another phone', async () => {
    const services = ana();
    await openProfile(services);
    expect(services.devices.writes).toBe(1);
    await act(async () => services.devices.close(SYNTHETIC_DEVICE));
    expect(services.session.deletedWith).toEqual(['closed']);
    expect(await screen.findByText('Entrar a PorphyApp')).toBeTruthy();
  });
});

describe('Privacidad y términos, y borrar la cuenta', () => {
  it('Ve qué aceptó y relee los términos: what, which version and when; the texts without «Acepto»', async () => {
    const services = ana();
    await openProfile(services);
    expect(screen.getByText('Política de privacidad y términos de uso')).toBeTruthy();
    expect(screen.getByText(`Versión ${services.content.legalTexts().versionLabel}`)).toBeTruthy();
    expect(screen.getByText(/^Los aceptaste el \d+ de [a-z]+ de \d{4}$/)).toBeTruthy();
    await press('Leer la privacidad y los términos');
    expect(screen.getAllByText(new RegExp(`^Versión ${services.content.legalTexts().versionLabel}`)).length).toBeGreaterThan(1);
    expect(screen.queryByRole('button', { name: 'Acepto' })).toBeNull();
    await press('Cerrar');
  });

  it('Cerrar sesión al final: after «Más opciones de la cuenta», with no «Sesión» title and no line about the data', async () => {
    await openProfile(ana());
    expect(screen.queryByText('Tus datos se quedan en la nube y en este celular.')).toBeNull();
    expect(screen.queryByText('Sesión')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Borrar mi cuenta' })).toBeNull();
    const more = screen.getByRole('button', { name: 'Más opciones de la cuenta', expanded: false });
    const buttons = screen.getAllByRole('button');
    const signOut = screen.getAllByRole('button', { name: 'Cerrar sesión' }).at(-1)!;
    expect(buttons.indexOf(signOut)).toBe(buttons.indexOf(more) + 1);
    await press('Más opciones de la cuenta');
    expect(screen.getByRole('button', { name: 'Más opciones de la cuenta', expanded: true })).toBeTruthy();
    expect(screen.getByText('Borra tus datos de este celular y de la nube. No se puede deshacer.')).toBeTruthy();
    const after = screen.getAllByRole('button');
    expect(after.indexOf(screen.getByRole('button', { name: 'Borrar mi cuenta' }))).toBe(after.indexOf(screen.getByRole('button', { name: 'Más opciones de la cuenta' })) + 1);
    // Con las opciones abiertas: «Borrar mi cuenta» right above «Cerrar sesión», which stays the last.
    expect(after.indexOf(screen.getAllByRole('button', { name: 'Cerrar sesión' }).at(-1)!)).toBe(after.indexOf(screen.getByRole('button', { name: 'Borrar mi cuenta' })) + 1);
  });

  it('Borra su cuenta: «Borrando…» while it waits, then the phone is left as new with «Tu cuenta se borró.»', async () => {
    const services = ana();
    await openProfile(services);
    await press('Más opciones de la cuenta');
    await press('Borrar mi cuenta');
    expect(screen.getByText('Se borran tu cuenta y todos tus datos, también los de la nube. No se puede deshacer.')).toBeTruthy();
    await press('Borrar cuenta');
    expect(services.account.deleted).toBe(1);
    expect(services.session.deletedWith).toEqual(['deleted']);
    expect(services.localDb.peek(`patients/${UID}`)).toBeNull();
    expect(services.keyValue.get('access.notice')).toBe('deleted');
    expect(await screen.findByText('Entrar a PorphyApp')).toBeTruthy();
  });

  it('Sin conexión: it says it needs connection and deletes nothing', async () => {
    const services = ana();
    await openProfile(services);
    services.account.failNext('offline');
    await press('Más opciones de la cuenta');
    await press('Borrar mi cuenta');
    await press('Borrar cuenta');
    expect(screen.getByText('Necesitas conexión para borrar tu cuenta.')).toBeTruthy();
    expect(services.session.deletedWith).toEqual([]);
    expect(services.localDb.peek(`patients/${UID}`)).not.toBeNull();
  });

  it('a server error shows «No se borró tu cuenta», and deletes nothing', async () => {
    const services = ana();
    await openProfile(services);
    services.account.failNext('unavailable');
    await press('Más opciones de la cuenta');
    await press('Borrar mi cuenta');
    await press('Borrar cuenta');
    expect(screen.getByText('No se borró tu cuenta')).toBeTruthy();
    expect(screen.getByText('No pudimos borrar tu cuenta. Intenta otra vez.')).toBeTruthy();
    expect(services.session.deletedWith).toEqual([]);
    await press('Cancelar');
    expect(screen.queryByText('No se borró tu cuenta')).toBeNull();
  });

  it('Cambia de idea: «Cancelar» changes nothing', async () => {
    const services = ana();
    await openProfile(services);
    await press('Más opciones de la cuenta');
    await press('Borrar mi cuenta');
    await press('Cancelar');
    expect(services.account.deleted).toBe(0);
    expect(screen.queryByText('¿Borrar tu cuenta?')).toBeNull();
  });
});
