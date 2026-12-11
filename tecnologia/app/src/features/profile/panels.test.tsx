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

const press = async (name: string | RegExp, role: 'button' | 'radio' | 'checkbox' | 'menuitem' = 'button') => act(async () => fireEvent.press(screen.getAllByRole(role, { name }).at(-1)!));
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
    expect(screen.getByText('Salen en tu tarjeta de urgencias. Todo es opcional.')).toBeTruthy();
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

  it('the sex is two pills; a saved «Prefiero no decirlo» shows as nothing chosen and stays when saving', async () => {
    const services = ana(); // her profile says 'undisclosed'
    await openProfile(services);
    await press('Editar Sobre mí');
    expect(screen.queryByRole('radio', { name: 'Prefiero no decirlo' })).toBeNull();
    for (const name of ['Femenino', 'Masculino']) expect(screen.getByRole('radio', { name, selected: false })).toBeTruthy();
    await type('Nombres', 'Ana María');
    await press('Guardar');
    expect(saved(services).givenNames).toBe('Ana María');
    expect(saved(services).sex).toBe('undisclosed');
  });
});

describe('Mi salud', () => {
  it('La hospitalización sale del registro: read only, with its help always under the row', async () => {
    const services = ana();
    services.localDb.seed(`patients/${UID}/days/2026-11-12`, { entryDate: '2026-11-12', symptoms: 'some', values: {}, mood: null, erVisit: false, hospitalStay: true, updatedAt: 1, deviceId: 'd' });
    services.localDb.seed(`patients/${UID}/days/2026-11-20`, { entryDate: '2026-11-20', symptoms: 'none', values: {}, mood: null, erVisit: true, hospitalStay: false, updatedAt: 1, deviceId: 'd' });
    await openProfile(services);
    expect(await screen.findByLabelText('Última hospitalización: 12 nov 2026')).toBeTruthy();
    expect(screen.getByText('Sale de tu registro, cuando marcas que te quedaste en el hospital.')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /hospitalización/ })).toBeNull();
    await press('Editar Mi salud');
    expect(screen.queryByLabelText(/Última hospitalización/)).toBeNull();
  });

  it('Cirugía sin mes: saved and read «Colecistectomía · 2018»', async () => {
    const services = ana();
    await openProfile(services);
    await press('Editar Mi salud');
    await press('+ Añadir una cirugía');
    expect(screen.getByText('Cirugía 1')).toBeTruthy();
    await type('Nombre', 'Colecistectomía');
    await type('Año', '2018');
    await press('Guardar');
    expect(screen.getByLabelText('Cirugías previas: Colecistectomía · 2018')).toBeTruthy();
    expect(saved(services).surgeries).toEqual([{ name: 'Colecistectomía', year: 2018, month: null }]);
  });

  it('Mes sin año: the year field says what is missing and nothing is saved', async () => {
    await openProfile(ana());
    await press('Editar Mi salud');
    await press('+ Añadir una cirugía');
    await type('Nombre', 'Apendicectomía');
    await press('Mes, opcional: Elegir');
    await press('Marzo');
    expect(screen.getByText('Falta: el año de la cirugía')).toBeTruthy();
    expect(disabled('Guardar')).toBe(true);
    expect(screen.getByText('Revisa lo marcado arriba.')).toBeTruthy();
    await press('Quitar Apendicectomía');
    expect(screen.queryByText('Cirugía 1')).toBeNull();
  });

  it('No recuerda el año: the pill beside the field, the field empty and off, and no error', async () => {
    await openProfile(ana());
    await press('Editar Mi salud');
    await type('Año del diagnóstico', '');
    expect(screen.getByText('Falta: el año')).toBeTruthy();
    await press('No lo recuerdo', 'checkbox');
    expect(screen.getByRole('checkbox', { name: 'No lo recuerdo', checked: true })).toBeTruthy();
    const year = screen.getAllByLabelText('Año del diagnóstico').at(-1)!;
    expect(year.props.value).toBe('');
    expect(year.props.editable).toBe(false);
    expect(screen.queryByText('Falta: el año')).toBeNull();
    expect(screen.queryByText('Revisa lo marcado arriba.')).toBeNull();
  });

  it('Un año que no llega: nothing while typing, and once the field is left it says why', async () => {
    await openProfile(ana());
    await press('Editar Mi salud');
    await type('Año del diagnóstico', '2100');
    expect(screen.queryByText(/todavía no llega/)).toBeNull();
    await act(async () => fireEvent(screen.getAllByLabelText('Año del diagnóstico').at(-1)!, 'blur'));
    expect(screen.getByText('Ese año todavía no llega. Escribe 2026 o antes.')).toBeTruthy();
    expect(disabled('Guardar')).toBe(true);
    await type('Año del diagnóstico', '1975');
    expect(screen.getByText('Escribe 1990 o después: el año en que naciste.')).toBeTruthy();
    await type('Año del diagnóstico', '2015');
    expect(screen.queryByText(/el año en que naciste/)).toBeNull();
    expect(disabled('Guardar')).toBe(false);
  });

  it('Especialista con especialidad: a titled box with name, specialty and a phone with its country code', async () => {
    const services = ana();
    await openProfile(services);
    await press('Editar Mi salud');
    expect(screen.queryByLabelText('Celular')).toBeNull();
    await press('+ Añadir especialista');
    expect(screen.getByRole('button', { name: 'Código de país: Perú, +51' })).toBeTruthy();
    expect(screen.getAllByText('Especialista')).toHaveLength(2); // the group and the box's own title
    await type('Nombre', 'Dra. Rojas');
    await type('Especialidad, opcional', 'Hematología');
    await type('Celular', '987654321');
    expect(screen.getAllByLabelText('Celular').at(-1)!.props.value).toBe('987 654 321');
    await press('Guardar');
    expect(saved(services).specialist).toEqual({ name: 'Dra. Rojas', phone: '+51 987654321', specialty: 'Hematología' });
    expect(screen.getByLabelText('Nombre: Dra. Rojas')).toBeTruthy();
    expect(screen.getByLabelText('Especialidad: Hematología')).toBeTruthy();
    expect(screen.getByLabelText('Celular: +51 987 654 321')).toBeTruthy();
  });

  it('No deja escribir de más: with +51 the field keeps the first 9 digits', async () => {
    await openProfile(ana());
    await press('Editar Mi salud');
    await press('+ Añadir especialista');
    await type('Celular', '987654321123');
    expect(screen.getAllByLabelText('Celular').at(-1)!.props.value).toBe('987 654 321');
  });

  it('Faltan números: the field says how many, and nothing is saved', async () => {
    const services = ana();
    await openProfile(services);
    await press('Editar Mi salud');
    await press('+ Añadir especialista');
    await type('Celular', '98765');
    await act(async () => fireEvent(screen.getAllByLabelText('Celular').at(-1)!, 'blur'));
    expect(screen.getByText('En Perú son 8 o 9 números.')).toBeTruthy();
    expect(disabled('Guardar')).toBe(true);
    expect(saved(services).specialist ?? null).toBeNull();
  });

  it('Otro país: Bolivia shows +591 and takes up to 8 digits', async () => {
    await openProfile(ana());
    await press('Editar Mi salud');
    await press('+ Añadir especialista');
    await press('Código de país: Perú, +51');
    expect(screen.getByRole('radio', { name: 'Perú, +51', selected: true })).toBeTruthy();
    await press('Bolivia, +591', 'radio');
    expect(screen.getByRole('button', { name: 'Código de país: Bolivia, +591' })).toBeTruthy();
    await type('Celular', '7123456789');
    expect(screen.getAllByLabelText('Celular').at(-1)!.props.value).toBe('7123 4567');
  });

  it('Las dos pruebas: two pills of several options, both can be chosen and are read as chosen', async () => {
    const services = ana();
    await openProfile(services);
    await press('Editar Mi salud');
    expect(screen.queryByRole('checkbox', { name: 'Las dos' })).toBeNull();
    expect(screen.getByText('Puedes elegir las dos.')).toBeTruthy();
    await press('Genética', 'checkbox');
    expect(screen.getByRole('checkbox', { name: 'Bioquímica', checked: true })).toBeTruthy();
    expect(screen.getByRole('checkbox', { name: 'Genética', checked: true })).toBeTruthy();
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
    // Six circles, each read with its name and whether it is chosen; the chosen name above.
    for (const name of ['Durazno', 'Miel', 'Cielo', 'Rosa', 'Arena']) expect(screen.getByRole('radio', { name, selected: false })).toBeTruthy();
    expect(screen.getByRole('radio', { name: 'Menta', selected: true })).toBeTruthy();
    await press('Cielo', 'radio');
    expect(screen.getByRole('radio', { name: 'Cielo', selected: true })).toBeTruthy();
    expect(screen.getAllByText('Cielo').length).toBeGreaterThan(0);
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
    // Folded: one row with the count, nothing of «Asma» until it is opened.
    expect(screen.getByRole('button', { name: 'Archivadas (1)', expanded: false })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Más opciones de Asma' })).toBeNull();
    expect(stored(services, 'cond-asma').archived).toBe(true);
    let kept: unknown = null;
    services.localDb.observeDoc(`patients/${UID}/days/2026-12-01`, (d) => (kept = d), () => {})();
    expect(kept).toMatchObject({ conditions: { 'cond-asma': 'some' } });
  });

  it('Restaura desde las archivadas: open the fold, «Más opciones» → «Restaurar», and the row goes away', async () => {
    const services = ana();
    condition(services, 'Asma', 'sky', true);
    await openProfile(services);
    await press('Archivadas (1)');
    expect(screen.getByRole('button', { name: 'Archivadas (1)', expanded: true })).toBeTruthy();
    expect(screen.getByLabelText('Asma, Cielo · archivada')).toBeTruthy();
    await press('Más opciones de Asma');
    await press('Restaurar', 'menuitem');
    expect(stored(services, 'cond-asma').archived).toBe(false);
    expect(screen.getByRole('button', { name: 'Asma, Cielo' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /^Archivadas/ })).toBeNull();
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
    // Under its group, read out by TalkBack.
    expect((screen.getByText('Añade al menos una alergia.').parent as { props: { accessibilityLiveRegion?: string } }).props.accessibilityLiveRegion).toBe('polite');
    await type('Añadir alergia', 'penicilina');
    await press('Añadir');
    expect(screen.getByRole('button', { name: 'Quitar Penicilina' })).toBeTruthy();
    expect(screen.getByText('¿Tienes otra?')).toBeTruthy();
    await press('Guardar');
    expect(screen.getByLabelText('Alergias: Penicilina')).toBeTruthy();
    expect(saved(services).emergency).toMatchObject({ hasAllergies: true, allergies: ['Penicilina'] });
  });

  it('Una segunda alergia: «+ Añadir otra alergia» opens the field, and it closes again after «Añadir»', async () => {
    const services = ana();
    await openProfile(services);
    await press('Editar Para urgencias');
    await press('Sí', 'radio');
    await type('Añadir alergia', 'Penicilina');
    await press('Añadir');
    expect(screen.queryByLabelText('Añadir otra alergia')).toBeNull();
    await press('+ Añadir otra alergia');
    await type('Añadir otra alergia', 'Látex');
    await press('Añadir');
    for (const a of ['Penicilina', 'Látex']) expect(screen.getByRole('button', { name: `Quitar ${a}` })).toBeTruthy();
    expect(screen.queryByLabelText('Añadir otra alergia')).toBeNull();
    expect(screen.getByText('¿Tienes otra?')).toBeTruthy();
    expect(screen.getByRole('button', { name: '+ Añadir otra alergia' })).toBeTruthy();
    await press('Guardar');
    expect(saved(services).emergency?.allergies).toEqual(['Penicilina', 'Látex']);
  });

  it('a contact phone keeps its code, and one saved without it reads as the profile country', async () => {
    const services = ana('PCT', { emergency: { bloodType: null, hasAllergies: null, allergies: [], heightCm: null, weightKg: null, contacts: [{ givenNames: 'Rosa', familyNames: 'Q', phone: '987654321' }] } });
    await openProfile(services);
    expect(screen.getByLabelText('Contacto 1: Rosa Q · +51 987 654 321')).toBeTruthy();
    await press('Editar Para urgencias');
    await press('Código de país: Perú, +51');
    await press('Bolivia, +591', 'radio');
    await type('Celular', '71234567');
    await press('Guardar');
    expect(saved(services).emergency?.contacts[0].phone).toBe('+591 71234567');
    expect(screen.getByLabelText('Contacto 1: Rosa Q · +591 7123 4567')).toBeTruthy();
  });

  it('Un cuarto contacto: with three, «+ Añadir otro contacto» is gone', async () => {
    const contacts = [1, 2, 3].map((n) => ({ givenNames: `Contacto${n}`, familyNames: 'Q', phone: `98765432${n}` }));
    await openProfile(ana('PCT', { emergency: { bloodType: 'O+', hasAllergies: false, allergies: [], heightCm: null, weightKg: null, contacts } }));
    expect(screen.getByLabelText('Contacto 3: Contacto3 Q · +51 987 654 323')).toBeTruthy();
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
