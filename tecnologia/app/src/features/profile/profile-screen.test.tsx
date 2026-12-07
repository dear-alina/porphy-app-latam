import { act, fireEvent, screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import { Text } from 'react-native';
import AppTabs from '@/app/(app)/_layout';
import CareRoute from '@/app/(app)/care';
import ProfileRoute from '@/app/(app)/profile';
import { RootNavigator } from '@/app/_layout';
import Index from '@/app/index';
import { ServicesProvider } from '@/platform/services';
import { createMemoryServices, syntheticProfile, type MemoryServices } from '@/platform/services.memory';

const UID = 'synthetic-patient-01';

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

function ana() {
  const services = createMemoryServices({ type: 'cutaneous-general' });
  services.localDb.seed(`patients/${UID}`, { ...syntheticProfile('cutaneous-general'), givenNames: 'Ana', familyNames: 'Quispe' });
  return services;
}

describe('profile and care tabs', () => {
  it('Perfil shows the name and the family without a diagnosis', async () => {
    await openTab(ana(), /Perfil/);
    expect(screen.getByText('Ana Quispe')).toBeTruthy();
    expect(screen.getByText('Porfiria cutánea, sin diagnóstico')).toBeTruthy();
  });

  it('a diagnosed type shows its code and name', async () => {
    await openTab(createMemoryServices({ type: 'PCT' }), /Perfil/);
    expect(screen.getByText('PCT · Porfiria cutánea tarda')).toBeTruthy();
  });

  it('«Cerrar sesión» goes back to sign-in and the tabs are out of reach; the data stays', async () => {
    const services = ana();
    await openTab(services, /Perfil/);
    await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Cerrar sesión' })));
    expect(screen.getByText('Entrar a PorphyApp')).toBeTruthy();
    expect(screen.queryByText('Ana Quispe')).toBeNull();

    await act(() => services.session.signInWithGoogle());
    expect(await screen.findByText('Pantalla de inicio')).toBeTruthy();
  });

  it('Cuidados says what it is for', async () => {
    await openTab(ana(), /Cuidados/);
    expect(screen.getByRole('header', { name: 'Cuidados' })).toBeTruthy();
    expect(screen.getByText('Aquí vas a tener tus tratamientos y recordatorios.')).toBeTruthy();
  });
});
