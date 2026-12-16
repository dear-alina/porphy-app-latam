import { act, fireEvent, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import { renderRouter } from 'expo-router/testing-library';
import { Text } from 'react-native';
import { RootNavigator } from '@/app/_layout';
import NoticesRoute from '@/app/notifications/index';
import ScheduledRoute from '@/app/notifications/scheduled';
import { createMemoryLocalNotifications } from '@/platform/local-notifications.memory';
import { ServicesProvider } from '@/platform/services';
import { createMemoryServices, syntheticProfile } from '@/platform/services.memory';

const UID = 'synthetic-patient-01';
const clock = { now: () => new Date(2026, 11, 10, 7, 0).getTime() }; // Thursday
const TREATMENT = { id: 'tx-1', name: 'Givlaari', kind: 'medicine', dose: null, route: null, forCondition: null, status: 'active', startedOn: '2026-12-11', stoppedOn: null, remind: true, instructions: '', askedStillTakingAt: null, createdAt: clock.now(), schedule: { mode: 'course', from: '2026-12-11', to: '2026-12-11', times: ['09:00'] } };

async function open(opts: { permission?: 'granted' | 'denied'; treatments?: object[]; seed?: Record<string, object>; path?: '/notifications' } = {}) {
  const notifications = createMemoryLocalNotifications({ permission: opts.permission });
  const services = createMemoryServices({ type: 'AIP', clock, notifications });
  services.localDb.seed(`patients/${UID}`, syntheticProfile('AIP'));
  for (const t of opts.treatments ?? []) services.localDb.seed(`patients/${UID}/treatments/${(t as { id: string }).id}`, t);
  for (const [path, doc] of Object.entries(opts.seed ?? {})) services.localDb.seed(`patients/${UID}/${path}`, doc);
  const label = (text: string) =>
    function Screen() {
      return <Text>{text}</Text>;
    };
  await renderRouter(
    {
      _layout: function Layout() {
        return (
          <ServicesProvider services={services}>
            <RootNavigator />
          </ServicesProvider>
        );
      },
      index: label('Pantalla de inicio'),
      '(app)/care': label('Pantalla de cuidados'),
      'notifications/index': NoticesRoute,
      'notifications/scheduled': ScheduledRoute,
    },
    { initialUrl: '/' },
  );
  if (opts.path) await act(async () => router.navigate('/notifications'));
  await act(async () => {});
  return { services, notifications };
}
const press = (role: 'button' | 'switch' | 'radio', name: string | RegExp) => act(async () => fireEvent.press(screen.getByRole(role, { name })));

describe('«Mis avisos»', () => {
  it('the four switches with their first values; the permission is not asked on opening', async () => {
    const { notifications } = await open({ path: '/notifications' });
    expect(screen.getByRole('switch', { name: 'Recordatorios de tratamiento' })).toBeChecked();
    expect(screen.getByRole('switch', { name: 'Preguntarme si sigo con un tratamiento' })).toBeChecked();
    expect(screen.getByRole('switch', { name: 'Recordarme registrar el día' })).not.toBeChecked();
    expect(screen.getByRole('switch', { name: 'Eventos a los que me apunté' })).toBeChecked();
    expect(screen.getByText('Máximo 3 avisos al día. Las correcciones de información no cuentan.')).toBeTruthy();
    expect(await notifications.permission()).toBe('undetermined');
    await press('switch', 'Recordarme registrar el día');
    expect(await notifications.permission()).toBe('granted');
    expect(screen.getByLabelText('Hora del recordatorio').props.value).toBe('8:00');
    expect(screen.getByRole('radio', { name: 'p. m.' })).toBeSelected();
    await act(async () => fireEvent.changeText(screen.getByLabelText('Hora del recordatorio'), '930'));
    expect(new Date(notifications.planned[0].at).getHours()).toBe(21);
    expect(notifications.planned[0].title).toBe('¿Registras tu día?');
  });

  it('a reminder says neither the name nor the illness, opens «Cuidados», and turning its kind off removes it', async () => {
    const { notifications } = await open({ treatments: [TREATMENT] });
    expect(notifications.planned).toHaveLength(1);
    expect(notifications.planned[0]).toMatchObject({ title: 'Toca tu tratamiento de las 9:00 a. m.', route: '/care', at: new Date(2026, 11, 11, 9, 0).getTime() });
    expect(JSON.stringify(notifications.planned)).not.toMatch(/Givlaari|porfiria|AIP/i);
    await act(async () => notifications.tap('/care'));
    expect(screen.getByText('Pantalla de cuidados')).toBeTruthy();
    await act(async () => router.navigate('/notifications'));
    await press('switch', 'Recordatorios de tratamiento');
    expect(notifications.planned).toEqual([]);
  });

  it('without the permission it says so, opens the settings and keeps the choice', async () => {
    const { services, notifications } = await open({ permission: 'denied', path: '/notifications' });
    expect(screen.getByText('Tu celular no deja que la app te avise.')).toBeTruthy();
    await press('button', 'Abrir ajustes');
    expect(notifications.settingsOpened).toBe(1);
    await press('switch', 'Recordarme registrar el día');
    expect(services.keyValue.get('notifications.prefs')).toMatchObject({ daily: true });
  });

  it('«Lo programado» opens the list by day', async () => {
    await open({ treatments: [TREATMENT], path: '/notifications' });
    expect(screen.getByText('1 aviso')).toBeTruthy();
    await press('button', 'Próximos 7 días. 1 aviso');
    expect(screen.getByLabelText('Mañana, 9:00 a. m.: Tratamiento')).toBeTruthy();
  });
});

describe('the notices about the log', () => {
  const day = (date: string, value: number) => ({ entryDate: date, symptoms: 'some', values: { 'abdominal-pain': value }, mood: null, erVisit: false, hospitalStay: false, updatedAt: 1, deviceId: 'd' });
  const three = { 'days/2026-12-07': day('2026-12-07', 6), 'days/2026-12-08': day('2026-12-08', 5), 'days/2026-12-09': day('2026-12-09', 7) };

  it('is created, shown when it happens, once, and can be turned off and deleted', async () => {
    const { services, notifications } = await open({ seed: three, path: '/notifications' });
    await press('button', 'Añadir un aviso');
    await press('radio', 'Dolor abdominal');
    expect(screen.getByText('Avísame si llevo 4 días con dolor abdominal 5 o más.')).toBeTruthy();
    await press('button', 'Cuántos días seguidos: menos');
    expect(screen.getByText('Avísame si llevo 3 días con dolor abdominal 5 o más.')).toBeTruthy();
    await press('button', 'Cuántos días seguidos: más');
    await press('button', 'Guardar');
    expect(notifications.shown).toEqual([]);

    const save = (date: string, value: number) => act(async () => services.localDb.seed(`patients/${UID}/days/${date}`, day(date, value)));
    await save('2026-12-10', 5);
    expect(notifications.shown.map((n) => n.title)).toEqual(['Llevas 4 días con dolor abdominal 5 o más.']);
    await save('2026-12-10', 6);
    expect(notifications.shown).toHaveLength(1);

    await press('switch', 'Dolor abdominal 5 o más');
    expect(screen.getByRole('switch', { name: 'Dolor abdominal 5 o más' })).not.toBeChecked();
    await press('button', 'Borrar el aviso de Dolor abdominal 5 o más');
    await press('button', 'Borrar');
    expect(screen.queryByText('Dolor abdominal 5 o más')).toBeNull();
  });
});
