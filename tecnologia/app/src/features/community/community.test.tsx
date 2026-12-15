import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { ServicesProvider } from '@/platform/services';
import { createMemoryServices, type MemoryServices } from '@/platform/services.memory';
import { createMemoryContentSource } from '@/platform/content-source.memory';
import type { CommunityEvent } from '@/shared/domain/content';
import type { PorphyriaType } from '@/shared/domain/profile';
import { CommunityScreen } from './community-screen';
import { eventIcs, visibleEvents } from './events';
import { FeedbackScreen } from './feedback-screen';
import { SIGNUPS_KEY } from './signups';

const mockPush = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: () => ({ back: jest.fn(), replace: jest.fn(), push: mockPush, canGoBack: () => true }),
  Redirect: ({ href }: { href: string }) => {
    const { Text } = jest.requireActual('react-native');
    return <Text>{`→ ${href}`}</Text>;
  },
}));

const NOW = Date.parse('2026-12-14T12:00:00-05:00');
const ev = (id: string, name: string, audience: CommunityEvent['audience'], startsAt = '2026-12-16T18:00:00-05:00'): CommunityEvent => ({ id, name, startsAt, durationMinutes: 90, online: true, audience });
const EVENTS = [ev('abierto', 'Encuentro abierto de diciembre', 'all'), ev('aip', 'Grupo de AIP', 'AIP', '2026-12-17T19:00:00-05:00'), ev('epp', 'Grupo de EPP', 'EPP')];

const setup = (type: PorphyriaType, events: readonly CommunityEvent[] = EVENTS) => {
  const services = createMemoryServices({ type, clock: { now: () => NOW } });
  return { ...services, content: createMemoryContentSource({ events }) } as MemoryServices;
};
const show = async (services: MemoryServices, screenEl: React.ReactElement) => {
  await render(<ServicesProvider services={services}>{screenEl}</ServicesProvider>);
  return services;
};
const press = (name: string | RegExp, role: 'button' | 'checkbox' = 'button') => act(async () => fireEvent.press(screen.getByRole(role, { name })));

describe('the events they can see', () => {
  it('a person with AIP sees the open one and the AIP group, not EPP', async () => {
    await show(setup('AIP'), <CommunityScreen />);
    expect(screen.getByText('Encuentro abierto de diciembre')).toBeTruthy();
    expect(screen.getAllByText('Grupo de AIP')).toHaveLength(2); // its name and its group
    expect(screen.queryByText('Grupo de EPP')).toBeNull();
    expect(screen.getByText('Abierto a todos')).toBeTruthy();
    expect(screen.getByText('Próximas sesiones · apúntate aquí')).toBeTruthy();
  });
  it('the family without a diagnosis sees its family’s groups; a finished one goes away', () => {
    const fam = ev('agudas', 'Grupo de porfirias agudas', 'hepatic');
    const old = ev('viejo', 'Viejo', 'all', '2026-12-01T18:00:00-05:00');
    expect(visibleEvents([...EVENTS, fam, old], 'hepatic-general', NOW).map((e) => e.id)).toEqual(['abierto', 'agudas']);
  });
  it('without events: «No hay eventos por ahora.»', async () => {
    await show(setup('AIP', []), <CommunityScreen />);
    expect(screen.getByText('No hay eventos por ahora.')).toBeTruthy();
  });
  it('the list opens porphyria.lat and the opinion', async () => {
    const services = await show(setup('AIP'), <CommunityScreen />);
    await press(/Buscar un especialista/);
    await press(/Biblioteca UPA/);
    await press(/Ayúdanos a mejorar la app/);
    expect(services.browser.opened).toEqual(['https://porphyria.lat/especialistas', 'https://porphyria.lat/biblioteca']);
    expect(mockPush).toHaveBeenCalledWith('/feedback');
  });
  it('with the community off, back to Home', async () => {
    const services = setup('AIP');
    services.localDb.seed('app-config/current', { features: { community: false } });
    await show(services, <CommunityScreen />);
    expect(screen.getByText('→ /home')).toBeTruthy();
  });
});

describe('signing up with a preview', () => {
  it('sees their name and email, confirms, and the event says «Apuntado»', async () => {
    const services = await show(setup('AIP'), <CommunityScreen />);
    await press('Apuntarme a Encuentro abierto de diciembre');
    expect(screen.getByText('Esto le llega a UPA para apuntarte:')).toBeTruthy();
    expect(screen.getByText('Paciente Sintético')).toBeTruthy();
    expect(screen.getByText('paciente.sintetico@correo.pe')).toBeTruthy();
    expect(screen.queryByRole('checkbox', { name: 'Compartir mi tipo de porfiria con este evento' })).toBeNull();
    await press('Apuntarme');
    expect(services.localDb.peek('event-signups/abierto_synthetic-patient-01')).toEqual({
      uid: 'synthetic-patient-01',
      eventId: 'abierto',
      givenNames: 'Paciente',
      familyNames: 'Sintético',
      email: 'paciente.sintetico@correo.pe',
      signedUpAt: NOW,
    });
    expect(screen.getByText('Apuntado')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Añadir a mi calendario' })).toBeTruthy();
  });

  it('«Cancelar» sends nothing', async () => {
    const services = await show(setup('AIP'), <CommunityScreen />);
    await press('Apuntarme a Grupo de AIP');
    await press('Cancelar');
    expect(services.localDb.peek('event-signups/aip_synthetic-patient-01')).toBeNull();
    expect(services.keyValue.get(SIGNUPS_KEY)).toBeNull();
  });

  it('in a group the type goes only when ticked, and the calendar says «Encuentro UPA», without «AIP»', async () => {
    const services = await show(setup('AIP'), <CommunityScreen />);
    await press('Apuntarme a Grupo de AIP');
    expect(screen.getByRole('checkbox', { name: 'Compartir mi tipo de porfiria con este evento' })).not.toBeChecked();
    await press('Compartir mi tipo de porfiria con este evento', 'checkbox');
    await press('Apuntarme');
    expect(services.localDb.peek('event-signups/aip_synthetic-patient-01')).toMatchObject({ type: 'AIP' });
    await press('Añadir a mi calendario');
    const [shared] = services.documents.shared;
    expect(shared).toMatchObject({ mimeType: 'text/calendar', title: 'Encuentro UPA' });
    const ics = String(services.documents.files.get(shared.uri));
    expect(ics).toContain('SUMMARY:Encuentro UPA');
    expect(ics).toContain('DTSTART:20261218T000000Z');
    expect(`${shared.uri} ${ics}`).not.toMatch(/AIP|aip/);
  });

  it('without connection it is kept and goes when the connection comes back', async () => {
    const services = setup('AIP');
    services.teamDb.setOnline(false);
    await show(services, <CommunityScreen />);
    await press('Apuntarme a Encuentro abierto de diciembre');
    await press('Apuntarme');
    expect(screen.getByText('Se envía cuando tengas conexión.')).toBeTruthy();
    await act(async () => services.teamDb.setOnline(true));
    expect(services.localDb.peek('event-signups/abierto_synthetic-patient-01')).toBeTruthy();
    expect(screen.queryByText('Se envía cuando tengas conexión.')).toBeNull();
  });

  it('the first sign-up asks for the notices’ permission, for the reminder an hour before', async () => {
    const services = await show(setup('AIP'), <CommunityScreen />);
    await press('Apuntarme a Encuentro abierto de diciembre');
    await press('Apuntarme');
    expect(await services.notifications.permission()).toBe('granted');
  });

  it('the calendar file never carries the event’s name', () => {
    expect(eventIcs(EVENTS[1], NOW)).not.toContain('Grupo');
  });
});

describe('the opinion', () => {
  it('PCT: «Me falta algo» and a text, without the type: «Gracias. Le llegó a UPA.», and nothing of the person', async () => {
    const services = setup('PCT');
    const create = jest.spyOn(services.teamDb, 'create');
    await show(services, <FeedbackScreen />);
    expect(screen.getByRole('button', { name: 'Enviar opinión' })).toBeDisabled();
    expect(screen.getByRole('checkbox', { name: 'Enviar mi tipo de porfiria (PCT)' })).not.toBeChecked();
    await press('Me falta algo', 'checkbox');
    await act(async () => fireEvent.changeText(screen.getByLabelText(/En tus palabras/), 'Un modo para la noche'));
    expect(screen.getByText('21/500')).toBeTruthy();
    await press('Enviar opinión');
    expect(screen.getByText('Gracias. Le llegó a UPA.')).toBeTruthy();
    const sent = create.mock.calls.map(([, data]) => data);
    expect(create.mock.calls[0][0]).toMatch(/^feedback\/[a-z0-9]+$/);
    expect(sent).toEqual([{ chips: ['Me falta algo'], text: 'Un modo para la noche', sentAt: NOW }]);
    expect(JSON.stringify(sent)).not.toMatch(/PCT|Paciente|correo|synthetic/);
  });
  it('without a diagnosis it offers the family, and sends it only when ticked', async () => {
    const services = setup('hepatic-general');
    const create = jest.spyOn(services.teamDb, 'create');
    await show(services, <FeedbackScreen />);
    await press('Es demasiado', 'checkbox');
    await press('Enviar mi familia (hepática), no un tipo confirmado', 'checkbox');
    await press('Enviar opinión');
    expect(create.mock.calls.map(([, data]) => data)).toEqual([{ chips: ['Es demasiado'], text: '', family: 'hepatic', sentAt: NOW }]);
  });
});
