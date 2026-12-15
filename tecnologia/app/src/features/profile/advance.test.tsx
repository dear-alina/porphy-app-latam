import { act, fireEvent, screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import AppTabs from '@/app/(app)/_layout';
import ProfileRoute from '@/app/(app)/profile';
import { RootNavigator } from '@/app/_layout';
import Index from '@/app/index';
import { ServicesProvider } from '@/platform/services';
import { createMemoryServices, syntheticProfile } from '@/platform/services.memory';

// What is chosen, not typed, moves the editor on to the next question (task 0.12 of v1-resto-de-pantallas).
const mockAdvance = jest.fn();
jest.mock('@/shared/ui/keyboard-form', () => ({ ...jest.requireActual('@/shared/ui/keyboard-form'), useAdvance: () => mockAdvance }));

const UID = 'synthetic-patient-01';

async function openProfile() {
  const services = createMemoryServices({ type: 'PCT', clock: { now: () => new Date(2026, 11, 4, 9).getTime() } });
  const base = syntheticProfile('PCT');
  services.localDb.seed(`patients/${UID}`, { ...base, givenNames: 'Ana', familyNames: 'Quispe', birthDate: '1990-03-07', porphyria: { ...base.porphyria, year: 2019, tests: ['biochemical'] } });
  const Root = () => (
    <ServicesProvider services={services}>
      <RootNavigator />
    </ServicesProvider>
  );
  await renderRouter({ _layout: Root, index: Index, '(app)/_layout': AppTabs, '(app)/home': () => null, '(app)/profile': ProfileRoute }, { initialUrl: '/' });
  await act(async () => fireEvent.press(await screen.findByRole('button', { name: /Perfil/ })));
}

beforeEach(() => mockAdvance.mockClear());

describe('choosing moves on in the editors of Perfil', () => {
  it('Sobre mí: after the sex, on to the first level of the place', async () => {
    await openProfile();
    await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Editar Sobre mí' })));
    await act(async () => fireEvent.press(screen.getByRole('radio', { name: 'Masculino' })));
    expect(mockAdvance).toHaveBeenCalledWith('place-0');
  });

  it('Mi salud: «No recuerdo» goes on to how it was confirmed, and taking it off stays', async () => {
    await openProfile();
    await act(async () => fireEvent.press(screen.getByRole('button', { name: /^Mi salud\. / })));
    await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Editar Mi salud' })));
    await act(async () => fireEvent.press(screen.getByRole('checkbox', { name: 'No recuerdo' })));
    expect(mockAdvance).toHaveBeenCalledWith('tests');
    mockAdvance.mockClear();
    await act(async () => fireEvent.press(screen.getByRole('checkbox', { name: 'No recuerdo' })));
    expect(mockAdvance).not.toHaveBeenCalled();
  });
});
