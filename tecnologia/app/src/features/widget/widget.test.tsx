import { act, render } from '@testing-library/react-native';
import { ServicesProvider } from '@/platform/services';
import { createMemoryServices, type MemoryServices } from '@/platform/services.memory';
import { useWidgetInside, useWidgetOutside } from './use-widget-sync';

const NOW = Date.parse('2026-12-14T21:00:00-05:00');
function Inside() {
  useWidgetInside();
  return null;
}
function Outside() {
  useWidgetOutside(false);
  return null;
}
const day = (date: string) => ({ date, symptoms: 'none', values: {}, mood: null, erVisit: false, hospitalStay: false, updatedAt: 1, deviceId: 'd' });
const mount = async (services: MemoryServices, el: React.ReactElement) => render(<ServicesProvider services={services}>{el}</ServicesProvider>);

it('a person who logged today with 12 days: «12» and «Registrado hoy»', async () => {
  const services = createMemoryServices({ type: 'AIP', clock: { now: () => NOW } });
  for (let d = 3; d <= 14; d += 1) services.localDb.seed(`patients/synthetic-patient-01/days/2026-12-${String(d).padStart(2, '0')}`, day(`2026-12-${String(d).padStart(2, '0')}`));
  await mount(services, <Inside />);
  expect(services.widget.states.at(-1)).toEqual({ signedIn: true, loggedToday: true, count: 12, day: '2026-12-14', enabled: true });
});

it('saving the day redraws it with «Registrado hoy»', async () => {
  const services = createMemoryServices({ type: 'AIP', clock: { now: () => NOW } });
  services.localDb.seed('patients/synthetic-patient-01/days/2026-12-13', day('2026-12-13'));
  await mount(services, <Inside />);
  expect(services.widget.states.at(-1)).toMatchObject({ loggedToday: false, count: 1 });
  await act(async () => services.localDb.set('patients/synthetic-patient-01/days/2026-12-14', day('2026-12-14')));
  expect(services.widget.states.at(-1)).toMatchObject({ loggedToday: true, count: 2 });
});

it('turned off by the configuration, it says so to the widget', async () => {
  const services = createMemoryServices({ type: 'AIP', clock: { now: () => NOW } });
  services.localDb.seed('app-config/current', { features: { widget: false } });
  await mount(services, <Inside />);
  expect(services.widget.states.at(-1)).toMatchObject({ enabled: false });
});

it('without a session: only «Entrar»', async () => {
  const services = createMemoryServices({ signedIn: false });
  await mount(services, <Outside />);
  expect(services.widget.states).toEqual([{ signedIn: false, loggedToday: false, count: 0, day: '', enabled: true }]);
});
