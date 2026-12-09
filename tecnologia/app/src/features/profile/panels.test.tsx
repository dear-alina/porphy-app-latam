import { act, fireEvent, screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import { Text } from 'react-native';
import AppTabs from '@/app/(app)/_layout';
import HomeRoute from '@/app/(app)/home';
import ProfileRoute from '@/app/(app)/profile';
import { RootNavigator } from '@/app/_layout';
import Index from '@/app/index';
import { ServicesProvider } from '@/platform/services';
import { createMemoryServices, syntheticProfile, type MemoryServices } from '@/platform/services.memory';
import type { PatientProfile, PorphyriaType } from '@/shared/domain/profile';

// «Mi perfil» (spec profile): the panels, one at a time, with the rules of each one.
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
    '(app)/care': label('Cuidados'),
    '(app)/profile': ProfileRoute,
    'sign-in': label('Entrar a PorphyApp'),
  };
}

function ana(type: PorphyriaType = 'PCT', extra: Partial<PatientProfile> = {}) {
  const services = createMemoryServices({ type, clock });
  const base = syntheticProfile(type);
  const porphyria = base.porphyria.diagnosed ? { ...base.porphyria, year: 2019, tests: ['biochemical' as const] } : base.porphyria;
  services.localDb.seed(`patients/${UID}`, { ...base, givenNames: 'Ana', familyNames: 'Quispe', birthDate: '1990-03-07', porphyria, ...extra });
  return services;
}

async function openProfile(services: MemoryServices) {
  await renderRouter(routes(services), { initialUrl: '/' });
  await act(async () => fireEvent.press(await screen.findByRole('button', { name: /Perfil/ })));
}

function saved(services: MemoryServices): PatientProfile {
  let profile: PatientProfile | null = null;
  services.localDb.observeDoc<PatientProfile>(`patients/${UID}`, (p) => (profile = p), () => {})();
  return profile!;
}

const press = async (name: string | RegExp, role: 'button' | 'radio' | 'menuitem' = 'button') => act(async () => fireEvent.press(screen.getAllByRole(role, { name }).at(-1)!));
const type = async (label: string, text: string) => act(async () => fireEvent.changeText(screen.getAllByLabelText(label).at(-1)!, text));
const disabled = (name: string) => screen.getAllByRole('button', { name }).at(-1)!.props.accessibilityState.disabled;

describe('Cuatro paneles en orden', () => {
  it('Ve su perfil: «Sobre mí» first, the type with how it was confirmed, «Sin añadir» for the blood type', async () => {
    await openProfile(ana());
    expect(screen.getByRole('header', { name: 'Mi perfil' })).toBeTruthy();
    const headers = screen.getAllByRole('header').map((h) => h.props.children);
    const panels = headers.filter((h) => ['Sobre mí', 'Mi salud', 'Para urgencias', 'App y cuenta'].includes(h));
    expect(panels).toEqual(['Sobre mí', 'Mi salud', 'Para urgencias', 'App y cuenta']);
    expect(screen.getByText('PCT · Porfiria cutánea tarda')).toBeTruthy();
    expect(screen.getByText('Bioquímica · 2019')).toBeTruthy();
    expect(screen.getByLabelText('Grupo sanguíneo: Sin añadir')).toBeTruthy();
    expect(screen.getByText('Salen en tu tarjeta de urgencias.')).toBeTruthy();
  });

  it('Un panel a la vez: while «Sobre mí» is edited, «Editar» of «Para urgencias» is off', async () => {
    await openProfile(ana());
    await press('Editar Sobre mí');
    expect(screen.getByText('* Obligatorio')).toBeTruthy();
    expect(disabled('Editar Para urgencias')).toBe(true);
    await press('Cancelar');
    expect(disabled('Editar Para urgencias')).toBe(false);
  });

  it('Cancelar descarta: the old name stays and nothing is saved', async () => {
    const services = ana();
    await openProfile(services);
    await press('Editar Sobre mí');
    await type('Nombres', 'Lucía');
    await press('Cancelar');
    expect(screen.getByLabelText('Nombres: Ana')).toBeTruthy();
    expect(saved(services).givenNames).toBe('Ana');
  });
});

describe('Sobre mí', () => {
  it('Corrige su nombre: the panel and the home greeting show the new name', async () => {
    const services = ana();
    await openProfile(services);
    await press('Editar Sobre mí');
    expect(disabled('Guardar')).toBe(true); // nothing changed yet
    await type('Nombres', 'Lucía María');
    await press('Guardar');
    expect(screen.getByLabelText('Nombres: Lucía María')).toBeTruthy();
    expect(saved(services).givenNames).toBe('Lucía María');
    await act(async () => fireEvent.press(screen.getByRole('button', { name: /Inicio/ })));
    expect(await screen.findByText('Buenos días, Lucía.')).toBeTruthy();
  });

  it('Un nombre vacío no se guarda: the field says it, TalkBack reads it, and «Guardar» is off', async () => {
    await openProfile(ana());
    await press('Editar Sobre mí');
    await type('Nombres', '');
    expect(screen.getByText('Escribe tus nombres.')).toBeTruthy();
    expect(screen.getAllByLabelText('Nombres').at(-1)!.props.accessibilityHint).toBe('Escribe tus nombres.');
    expect(disabled('Guardar')).toBe(true);
  });

  it('Una fecha de menor de edad: refused with the text of onboarding', async () => {
    await openProfile(ana());
    await press('Editar Sobre mí');
    await type('Fecha de nacimiento', '04122011');
    expect(screen.getByText('Necesitas tener 18 años o más.')).toBeTruthy();
    expect(disabled('Guardar')).toBe(true);
  });

  it('the sex is one row of three connected buttons', async () => {
    await openProfile(ana());
    await press('Editar Sobre mí');
    for (const name of ['Femenino', 'Masculino', 'Prefiero no decirlo']) expect(screen.getByRole('radio', { name })).toBeTruthy();
    expect(screen.getByRole('radio', { name: 'Prefiero no decirlo', selected: true })).toBeTruthy();
  });
});

describe('Mi salud', () => {
  it('La hospitalización sale del registro: read only, with its «i»', async () => {
    const services = ana();
    services.localDb.seed(`patients/${UID}/days/2026-11-12`, { entryDate: '2026-11-12', symptoms: 'some', values: {}, mood: null, erVisit: false, hospitalStay: true, updatedAt: 1, deviceId: 'd' });
    services.localDb.seed(`patients/${UID}/days/2026-11-20`, { entryDate: '2026-11-20', symptoms: 'none', values: {}, mood: null, erVisit: true, hospitalStay: false, updatedAt: 1, deviceId: 'd' });
    await openProfile(services);
    expect(await screen.findByLabelText('Última hospitalización: 12 nov 2026')).toBeTruthy();
    await press('Sobre la última hospitalización');
    expect(screen.getByText('Sale de tu registro, cuando marcas que te quedaste en el hospital.')).toBeTruthy();
    await press('Editar Mi salud');
    expect(screen.queryByLabelText(/Última hospitalización/)).toBeNull();
  });

  it('Cirugía sin mes: saved and read «Colecistectomía · 2018»', async () => {
    const services = ana();
    await openProfile(services);
    await press('Editar Mi salud');
    await press('+ Añadir una cirugía');
    await type('Cirugía 1', 'Colecistectomía');
    await type('Año', '2018');
    await press('Guardar');
    expect(screen.getByLabelText('Cirugías previas: Colecistectomía · 2018')).toBeTruthy();
    expect(saved(services).surgeries).toEqual([{ name: 'Colecistectomía', year: 2018, month: null }]);
  });

  it('Mes sin año: the year field says what is missing and nothing is saved', async () => {
    await openProfile(ana());
    await press('Editar Mi salud');
    await press('+ Añadir una cirugía');
    await type('Cirugía 1', 'Apendicectomía');
    await press('Mes: Elegir');
    await press('Marzo');
    expect(screen.getByText('Falta: el año de la cirugía')).toBeTruthy();
    expect(disabled('Guardar')).toBe(true);
  });

  it('the specialist\'s two fields have their own labels', async () => {
    const services = ana();
    await openProfile(services);
    await press('Editar Mi salud');
    await type('Nombre', 'Dra. Rojas');
    await type('Teléfono', '01 555 1234');
    await press('Guardar');
    expect(saved(services).specialist).toEqual({ name: 'Dra. Rojas', phone: '01 555 1234' });
    expect(screen.getByLabelText('Nombre: Dra. Rojas')).toBeTruthy();
  });

  it('the diagnosis can be confirmed by both tests', async () => {
    const services = ana();
    await openProfile(services);
    await press('Editar Mi salud');
    await press('Las dos', 'radio');
    await press('Guardar');
    expect(saved(services).porphyria).toMatchObject({ tests: ['biochemical', 'genetic'], year: 2019 });
    expect(screen.getByText('Bioquímica y genética · 2019')).toBeTruthy();
  });
});

describe('Otras enfermedades en el perfil', () => {
  const condition = (services: MemoryServices, name: string, color: string, archived = false) =>
    services.localDb.seed(`patients/${UID}/conditions/cond-${name.toLowerCase()}`, { id: `cond-${name.toLowerCase()}`, name, color, archived, createdAt: 1 });
  const stored = (services: MemoryServices, id: string) => {
    let c: { color: string; archived: boolean } | null = null;
    services.localDb.observeDoc<{ color: string; archived: boolean }>(`patients/${UID}/conditions/${id}`, (d) => (c = d), () => {})();
    return c!;
  };

  it('Cambia el color: Diabetes from mint to sky, saved for the log too', async () => {
    const services = ana();
    condition(services, 'Diabetes', 'mint');
    await openProfile(services);
    await press('Diabetes, Menta');
    expect(screen.getByText('Editar enfermedad')).toBeTruthy();
    expect(disabled('Guardar')).toBe(true);
    await press('Cielo', 'radio');
    await press('Guardar');
    expect(screen.getByRole('button', { name: 'Diabetes, Cielo' })).toBeTruthy();
    expect(stored(services, 'cond-diabetes').color).toBe('sky');
  });

  it('Archiva sin perder lo anotado: «Más opciones» → «Archivar», and the days keep their values', async () => {
    const services = ana();
    condition(services, 'Asma', 'sky');
    const day = { entryDate: '2026-12-01', symptoms: 'some', values: {}, mood: null, erVisit: false, hospitalStay: false, conditions: { 'cond-asma': 'some' }, updatedAt: 1, deviceId: 'd' };
    services.localDb.seed(`patients/${UID}/days/2026-12-01`, day);
    await openProfile(services);
    await press('Más opciones de Asma');
    await press('Archivar', 'menuitem');
    expect(screen.getByRole('header', { name: 'Archivadas' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Restaurar «Asma»' })).toBeTruthy();
    expect(stored(services, 'cond-asma').archived).toBe(true);
    let kept: unknown = null;
    services.localDb.observeDoc(`patients/${UID}/days/2026-12-01`, (d) => (kept = d), () => {})();
    expect(kept).toMatchObject({ conditions: { 'cond-asma': 'some' } });
  });

  it('Un nombre repetido: «asma» offers to restore the archived «Asma»', async () => {
    const services = ana();
    condition(services, 'Asma', 'sky', true);
    await openProfile(services);
    await press('+ Añadir una enfermedad');
    await type('Nombre de la enfermedad', 'asma');
    await press('Restaurar «Asma»');
    expect(stored(services, 'cond-asma').archived).toBe(false);
    expect(screen.getByRole('button', { name: 'Asma, Cielo' })).toBeTruthy();
  });

  it('a name already in the list is told, not added', async () => {
    const services = ana();
    condition(services, 'Asma', 'sky');
    await openProfile(services);
    await press('+ Añadir una enfermedad');
    await type('Nombre de la enfermedad', 'ASMA');
    expect(screen.getByText('Ya está en tu lista.')).toBeTruthy();
    expect(disabled('Guardar')).toBe(true);
  });
});

describe('Para urgencias', () => {
  it('Agrega una alergia: «Sí», «Penicilina» with its «Quitar», then «Alergias · Penicilina»', async () => {
    const services = ana();
    await openProfile(services);
    await press('Editar Para urgencias');
    await press('Sí', 'radio');
    expect(screen.getByText('Añade al menos una alergia.')).toBeTruthy();
    await type('Añadir otra alergia', 'penicilina');
    await press('Añadir');
    expect(screen.getByRole('button', { name: 'Quitar Penicilina' })).toBeTruthy();
    await press('Guardar');
    expect(screen.getByLabelText('Alergias: Penicilina')).toBeTruthy();
    expect(saved(services).emergency).toMatchObject({ hasAllergies: true, allergies: ['Penicilina'] });
  });

  it('Un cuarto contacto: with three, «+ Añadir otro contacto» is gone', async () => {
    const contacts = [1, 2, 3].map((n) => ({ givenNames: `Contacto${n}`, familyNames: 'Q', phone: `98765432${n}` }));
    await openProfile(ana('PCT', { emergency: { bloodType: 'O+', hasAllergies: false, allergies: [], heightCm: null, weightKg: null, contacts } }));
    expect(screen.getByLabelText('Contacto 3: Contacto3 Q · 987654323')).toBeTruthy();
    await press('Editar Para urgencias');
    expect(screen.queryByRole('button', { name: '+ Añadir otro contacto' })).toBeNull();
    await press('Quitar el contacto 3');
    expect(screen.getByRole('button', { name: '+ Añadir otro contacto' })).toBeTruthy();
  });

  it('Una talla imposible: the field says the range and nothing is saved', async () => {
    const services = ana();
    await openProfile(services);
    await press('Editar Para urgencias');
    await type('Talla (cm)', '400');
    expect(screen.getByText('La talla va de 40 a 250 cm.')).toBeTruthy();
    expect(disabled('Guardar')).toBe(true);
    await type('Talla (cm)', '165');
    await press('Guardar');
    expect(saved(services).emergency?.heightCm).toBe(165);
    expect(screen.getByLabelText('Talla: 165 cm')).toBeTruthy();
  });

  it('a contact needs a name and a phone', async () => {
    await openProfile(ana());
    await press('Editar Para urgencias');
    await press('+ Añadir otro contacto');
    expect(screen.getByText('Escribe su nombre.')).toBeTruthy();
    expect(screen.getByText('Escribe su celular.')).toBeTruthy();
    expect(disabled('Guardar')).toBe(true);
  });
});
