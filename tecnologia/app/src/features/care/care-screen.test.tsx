import { act, fireEvent, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import { renderRouter } from 'expo-router/testing-library';
import { Text } from 'react-native';
import AppTabs from '@/app/(app)/_layout';
import CareRoute from '@/app/(app)/care';
import LogRoute from '@/app/(app)/log';
import { RootNavigator } from '@/app/_layout';
import Index from '@/app/index';
import TreatmentRoute from '@/app/treatment/[id]';
import { createMemoryLocalNotifications } from '@/platform/local-notifications.memory';
import { ServicesProvider } from '@/platform/services';
import { createMemoryServices, syntheticProfile, type MemoryServices } from '@/platform/services.memory';
import type { PorphyriaType } from '@/shared/domain/profile';
import type { Dose, Schedule, Treatment } from './treatment';

const UID = 'synthetic-patient-01';
const start = new Date(2026, 11, 14, 14, 20).getTime(); // Monday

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
    '(app)/home': label('Pantalla de inicio'),
    '(app)/log': LogRoute,
    '(app)/care': CareRoute,
    '(app)/profile': label('Pantalla de perfil'),
    'treatment/[id]': TreatmentRoute,
  };
}

const treatment = (id: string, over: Partial<Treatment> = {}): Treatment => ({
  id,
  name: 'Givlaari',
  kind: 'medicine',
  dose: null,
  route: null,
  schedule: { mode: 'times', times: ['09:00'] },
  forCondition: null,
  status: 'active',
  startedOn: '2026-12-01',
  stoppedOn: null,
  remind: true,
  instructions: '',
  askedStillTakingAt: null,
  createdAt: start,
  ...over,
});

function person(type: PorphyriaType, list: readonly Treatment[] = [], over: { conditions?: object[]; doses?: Record<string, Dose[]> } = {}) {
  const clock = { at: start, now: () => clock.at };
  const notifications = createMemoryLocalNotifications();
  const services = createMemoryServices({ type, clock, notifications });
  services.localDb.seed(`patients/${UID}`, { ...syntheticProfile(type), givenNames: 'Ana' });
  for (const t of list) services.localDb.seed(`patients/${UID}/treatments/${t.id}`, t);
  for (const [id, doses] of Object.entries(over.doses ?? {})) for (const d of doses) services.localDb.seed(`patients/${UID}/treatments/${id}/doses/${d.id}`, d);
  for (const c of over.conditions ?? []) services.localDb.seed(`patients/${UID}/conditions/${(c as { id: string }).id}`, c);
  return { services, clock, notifications };
}

const press = (name: string | RegExp, role: 'button' | 'radio' | 'switch' = 'button') => act(async () => fireEvent.press(screen.getByRole(role, { name })));
const type = (label: string | RegExp, text: string) => act(async () => fireEvent.changeText(screen.getByLabelText(label), text));
const peek = (services: MemoryServices, path: string) => services.localDb.peek(`patients/${UID}/treatments/${path}`);

async function openCare(services: MemoryServices) {
  await renderRouter(routes(services), { initialUrl: '/' });
  await screen.findByText('Pantalla de inicio');
  await act(async () => router.navigate('/care'));
}

describe('«Cuidados», the list', () => {
  it('without treatments', async () => {
    await openCare(person('AIP').services);
    expect(screen.getByText('No se sincroniza con tu historia clínica.')).toBeTruthy();
    expect(screen.getByText('Aún no tienes tratamientos.')).toBeTruthy();
    expect(screen.getAllByRole('button', { name: 'Añadir tratamiento' })).toHaveLength(2); // the «+» and the button
  });

  it('goes by state, and the header counts the active ones', async () => {
    const { services } = person('AIP', [treatment('a', { name: 'Viejo', status: 'stopped', stoppedOn: '2026-12-10', remind: false, createdAt: 1 }), treatment('b', { name: 'Nuevo', createdAt: 2 })]);
    await openCare(services);
    expect(screen.getByText('Mi registro de tratamientos · AIP')).toBeTruthy();
    expect(screen.getByText('1 activo')).toBeTruthy();
    expect(screen.getAllByText(/^(Viejo|Nuevo)$/).map((n) => n.props.children)).toEqual(['Nuevo', 'Viejo']);
    expect(screen.getByText('Activo')).toBeTruthy();
    expect(screen.getByText('Detenido')).toBeTruthy();
    expect(screen.getByText('10 de diciembre')).toBeTruthy();
    expect(screen.getByText('Recordatorio · 15 dic · Nuevo')).toBeTruthy();
    expect(screen.queryByText(/%|racha|total/i)).toBeNull();
  });

  it('shows five, and the rest in «Ver 2 más»', async () => {
    const { services } = person(
      'AIP',
      Array.from({ length: 7 }, (_, i) => treatment(`t${i}`, { name: `Tratamiento ${i + 1}`, remind: false, createdAt: i })),
    );
    await openCare(services);
    expect(screen.getAllByText(/^Tratamiento \d$/)).toHaveLength(5);
    await press('Ver 2 más');
    expect(screen.getAllByText(/^Tratamiento \d$/)).toHaveLength(7);
  });

  it('with another condition, in groups: the porphyria open, the other folded', async () => {
    const { services } = person('VP', [treatment('a', { remind: false }), treatment('b', { name: 'Levotiroxina', forCondition: 'cond-hipotiroidismo', remind: false })], {
      conditions: [{ id: 'cond-hipotiroidismo', name: 'Hipotiroidismo', color: 'mint', archived: false, createdAt: 1 }],
    });
    await openCare(services);
    expect(screen.getByText('Givlaari')).toBeTruthy();
    expect(screen.queryByText('Levotiroxina')).toBeNull();
    await press('Hipotiroidismo. 1 activo');
    expect(screen.getByText('Levotiroxina')).toBeTruthy();
    await press('Añadir un tratamiento para Hipotiroidismo');
    expect(screen.getByRole('radio', { name: 'Hipotiroidismo' })).toBeSelected();
  });
});

describe('adding and editing', () => {
  it('«Givlaari» every month, with its reminder: it asks for the phone’s permission then', async () => {
    const { services, notifications } = person('AIP');
    await openCare(services);
    expect(await notifications.permission()).toBe('undetermined');
    await act(async () => fireEvent.press(screen.getAllByRole('button', { name: 'Añadir tratamiento' })[0]));
    expect(screen.getByText('Falta: el nombre, cuándo lo tienes.')).toBeTruthy();
    await type('Nombre', 'Givlaari');
    await press('Regularmente', 'radio');
    await press('Pauta: Varias veces al día');
    await press('Cada…');
    await type('Última vez: día', '09');
    await type('Última vez: mes', '12');
    await type('Última vez: año', '2026');
    await type('Hora', '900');
    expect(screen.getByRole('switch', { name: 'Recordarme' })).toBeChecked();
    await act(async () => fireEvent.press(screen.getAllByRole('button', { name: 'Añadir tratamiento' }).at(-1)!));

    expect(screen.getByText('Medicamento · Cada mes')).toBeTruthy();
    expect(screen.getByText('Activo')).toBeTruthy();
    expect(screen.getByText('9 ene · 9:00 a. m.')).toBeTruthy();
    expect(screen.getByText('Recordatorio · 9 ene · Givlaari')).toBeTruthy();
    expect(await notifications.permission()).not.toBe('undetermined');
    expect(peek(services, `tx-${start}`)).toMatchObject({ name: 'Givlaari', schedule: { mode: 'every', every: 1, unit: 'months', lastTime: '2026-12-09T09:00' }, remind: true });
  });

  it('stopping it asks «Dejé el», turns the reminder off and sends it to the end', async () => {
    const { services } = person('AIP', [treatment('a')]);
    await openCare(services);
    await press(/^Givlaari\. Medicamento/);
    await press('Editar');
    await press('Detenido', 'radio');
    await type('Dejé el: día', '10');
    await press('Guardar');
    expect(peek(services, 'a')).toMatchObject({ status: 'stopped', stoppedOn: '2026-12-10', remind: false });
    expect(screen.getByLabelText('Dejé el: 10 de diciembre')).toBeTruthy();
    await press('Editar');
    await press('Activo', 'radio');
    await press('Guardar');
    expect(peek(services, 'a')).toMatchObject({ status: 'active', stoppedOn: null });
  });

  it('a page with its doses, and deleting it takes them too', async () => {
    const doses: Dose[] = [9, 10, 11, 12].map((d) => ({ id: `d${d}`, date: `2026-12-${String(d).padStart(2, '0')}`, time: '09:00', slot: '09:00', answer: d === 12 ? 'no' : 'yes' }));
    const { services } = person('AIP', [treatment('a')], { doses: { a: doses } });
    await openCare(services);
    await press(/^Givlaari\. Medicamento/);
    expect(screen.getByLabelText('12 dic · 9:00 a. m.: No lo tomé')).toBeTruthy();
    expect(screen.queryByLabelText('9 dic · 9:00 a. m.: Sí, lo tomé')).toBeNull();
    await press('Ver todas');
    expect(screen.getByLabelText('9 dic · 9:00 a. m.: Sí, lo tomé')).toBeTruthy();
    await press('Borrar este tratamiento');
    await press('Borrar');
    expect(peek(services, 'a')).toBeNull();
    expect(peek(services, 'a/doses/d9')).toBeNull();
    expect(screen.getByText('Aún no tienes tratamientos.')).toBeTruthy();
  });
});

describe('the doses', () => {
  it('«Sí, lo tomé» is kept at 9:00 and the card says «Tomado hoy»', async () => {
    const { services } = person('AIP', [treatment('a')]);
    await openCare(services);
    expect(screen.getByText('¿Lo tomaste?')).toBeTruthy();
    await press('Sí, lo tomé');
    expect(screen.getByText(/^Tomado hoy/)).toBeTruthy();
    expect(peek(services, 'a/doses/2026-12-14_0900')).toEqual({ id: '2026-12-14_0900', date: '2026-12-14', time: '09:00', slot: '09:00', answer: 'yes' });
    await press('Cambiar la toma de Givlaari de las 9:00 a. m.');
    await press('No lo tomé');
    expect(peek(services, 'a/doses/2026-12-14_0900')).toMatchObject({ answer: 'no' });
  });

  it('as needed: two doses with their hours, and one can be changed or deleted', async () => {
    const { services, clock } = person('AIP', [treatment('a', { name: 'Hemina', schedule: { mode: 'as-needed' }, remind: false })]);
    await openCare(services);
    expect(screen.queryByText('¿Lo tomaste?')).toBeNull();
    await press('Tomé una dosis');
    clock.at = new Date(2026, 11, 14, 20, 5).getTime();
    // The button looks at the clock when it is pressed, not only when it was drawn.
    await press('Tomé otra dosis');
    expect(screen.getByText('2:20 p. m.')).toBeTruthy();
    expect(screen.getByText('8:05 p. m.')).toBeTruthy();
    await press('Cambiar la toma de Hemina de las 2:20 p. m.');
    await type('Hora', '1:00');
    await press('Guardar');
    expect(peek(services, `a/doses/free-${start}`)).toMatchObject({ time: '13:00', slot: null });
    await press('Cambiar la toma de Hemina de las 1:00 p. m.');
    await press('Borrar');
    expect(peek(services, `a/doses/free-${start}`)).toBeNull();
  });

  it.each<[Treatment['kind'], string, string]>([
    ['procedure', 'Sí, hecho', 'Esta vez no'],
    ['other', 'Sí', 'Hoy no'],
  ])('a %s asks with its own words', async (kind, yes, no) => {
    await openCare(person('PCT', [treatment('a', { name: 'Flebotomía', kind })]).services);
    expect(screen.getByRole('button', { name: yes })).toBeTruthy();
    expect(screen.getByRole('button', { name: no })).toBeTruthy();
  });

  it.each<Schedule>([{ mode: 'ongoing' }, { mode: 'times', times: ['09:00'] }])('without «Recordarme», or «Continuo», nothing is asked: %j', async (schedule) => {
    await openCare(person('AIP', [treatment('a', { schedule, remind: false })]).services);
    expect(screen.queryByText('¿Lo tomaste?')).toBeNull();
    await press(/^Givlaari\. Medicamento/);
    expect(!!screen.queryByRole('button', { name: 'Tomé una dosis' })).toBe(schedule.mode === 'times');
  });
});

describe('limits and the log (decision 21)', () => {
  it('an injection as needed: after one, «Tomé otra dosis» waits 4 hours', async () => {
    const at = new Date(2026, 11, 14, 9, 28).getTime();
    const { services, clock } = person('VP', [treatment('a', { name: 'Diclofenaco', schedule: { mode: 'as-needed' }, route: 'intramuscular', remind: false })]);
    clock.at = at;
    await openCare(services);
    await press('Tomé una dosis');
    clock.at = new Date(2026, 11, 14, 9, 30).getTime();
    expect(screen.getByRole('button', { name: 'Tomé otra dosis' })).toBeDisabled();
    expect(screen.getByText('La siguiente se puede anotar desde las 1:28 p. m.')).toBeTruthy();
    await press('Tomé otra dosis');
    expect(peek(services, `a/doses/free-${clock.at}`)).toBeNull();
    // Changing its time cannot leave two within the 4 hours either.
    await press('Cambiar la toma de Diclofenaco de las 9:28 a. m.');
    await type('Hora', '7:00');
    expect(screen.getByRole('button', { name: 'Guardar' })).not.toBeDisabled();
  });

  it('the log shows one row per treatment, with how many as needed', async () => {
    const doses = [
      { id: 'free-1', date: '2026-12-14', time: '09:28', slot: null, answer: 'yes' as const },
      { id: 'free-2', date: '2026-12-14', time: '14:00', slot: null, answer: 'yes' as const },
    ];
    const { services } = person('VP', [treatment('a', { name: 'Diclofenaco', schedule: { mode: 'as-needed' }, route: 'intramuscular', remind: false })], { doses: { a: doses } });
    await openCare(services);
    expect(screen.getByText('9:28 a. m.')).toBeTruthy(); // «Cuidados» shows them all
    await act(async () => router.navigate('/log'));
    expect(await screen.findByText('Diclofenaco · según necesidad · 2 hoy')).toBeTruthy();
    expect(screen.queryByText('9:28 a. m.')).toBeNull();
    expect(screen.getByText('2:00 p. m.')).toBeTruthy();
    expect(screen.getByText('Ya anotaste 2 hoy.')).toBeTruthy();
  });
});

describe('«¿Lo sigues tomando?»', () => {
  const old = treatment('a', { schedule: { mode: 'as-needed' }, remind: false, createdAt: new Date(2026, 9, 1).getTime() });
  const doses = { a: [{ id: 'd', date: '2026-11-13', time: '09:00', slot: null, answer: 'yes' as const }] };

  it('after 31 days without a dose, once', async () => {
    const { services } = person('AIP', [old], { doses });
    await openCare(services);
    expect(screen.getByText('¿Lo sigues tomando?')).toBeTruthy();
    await press('Sí, sigo');
    expect(screen.queryByText('¿Lo sigues tomando?')).toBeNull();
  });

  it('«Lo dejé» asks only when, and stops it', async () => {
    const { services } = person('AIP', [old], { doses });
    await openCare(services);
    await press('Lo dejé');
    await press('Guardar');
    expect(peek(services, 'a')).toMatchObject({ status: 'stopped', stoppedOn: '2026-12-14' });
  });

  it('with the question off in «Mis avisos», it does not ask', async () => {
    const { services } = person('AIP', [old], { doses });
    services.keyValue.set('notifications.prefs', { stillTaking: false });
    await openCare(services);
    expect(screen.queryByText('¿Lo sigues tomando?')).toBeNull();
  });
});

describe('«Tratamientos de hoy» in the log', () => {
  const openLog = async (services: MemoryServices) => {
    await openCare(services);
    await act(async () => router.navigate('/log'));
  };

  it('is noted there and seen in «Cuidados», without colouring the day nor letting it be saved', async () => {
    const { services } = person('AIP', [treatment('a')]);
    await openLog(services);
    expect(screen.getByText('Tratamientos de hoy')).toBeTruthy();
    expect(screen.getByText('Givlaari · 9:00 a. m.')).toBeTruthy();
    await act(async () => fireEvent.press(screen.getAllByRole('button', { name: 'Sí, lo tomé' }).at(-1)!));
    expect(peek(services, 'a/doses/2026-12-14_0900')).toMatchObject({ answer: 'yes' });
    expect(services.localDb.peek(`patients/${UID}/days/2026-12-14`)).toBeNull();
    await act(async () => router.navigate('/care'));
    expect(screen.getAllByText(/^Tomado hoy/).length).toBeGreaterThan(0);
  });

  it('without active treatments there is no block', async () => {
    await openLog(person('AIP', [treatment('a', { status: 'stopped', remind: false })]).services);
    expect(screen.queryByText('Tratamientos de hoy')).toBeNull();
  });
});
