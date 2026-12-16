import { act, fireEvent, screen, within } from '@testing-library/react-native';
import { router } from 'expo-router';
import { renderRouter } from 'expo-router/testing-library';
import { Text } from 'react-native';
import AppTabs from '@/app/(app)/_layout';
import { RootNavigator } from '@/app/_layout';
import Index from '@/app/index';
import OnboardingIndex from '@/app/onboarding/index';
import SignInCompleteRoute from '@/app/sign-in-complete';
import { emailLinkRoute } from '@/features/sign-in';
import { createMemoryContentSource } from '@/platform/content-source.memory';
import { ServicesProvider } from '@/platform/services';
import { createMemoryServices, type MemoryServices } from '@/platform/services.memory';

// The real root navigator and onboarding redirect; every other screen is a label, so the test checks only
// which route each state can reach.
function routes(services: MemoryServices, overrides: Record<string, () => React.ReactNode> = {}) {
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
    '(app)/care': label('Pantalla de cuidados'),
    '(app)/profile': label('Pantalla de perfil'),
    light: label('Pantalla de la luz'),
    'onboarding/index': OnboardingIndex,
    'onboarding/about-you': label('Sobre ti'),
    'onboarding/your-porphyria': label('Tu porfiria'),
    'onboarding/terms': label('Política y términos'),
    'renew-terms': label('Términos nuevos'),
    'sign-in': label('Entrar a PorphyApp'),
    'sign-in-complete': label('Entrando'),
    legal: label('Política de privacidad'),
    ...overrides,
  };
}

describe('root navigation', () => {
  it('without a session only sign-in is reachable', async () => {
    await renderRouter(routes(createMemoryServices({ signedIn: false })), { initialUrl: '/' });
    expect(screen.getByText('Entrar a PorphyApp')).toBeTruthy();
  });

  it('with a session and no profile, onboarding opens', async () => {
    await renderRouter(routes(createMemoryServices()), { initialUrl: '/' });
    expect(screen.getByText('Sobre ti')).toBeTruthy();
  });

  it('onboarding is retaken at the step where it was left', async () => {
    const services = createMemoryServices();
    services.keyValue.set('onboarding.draft', { step: 'your-porphyria' });
    await renderRouter(routes(services), { initialUrl: '/' });
    expect(screen.getByText('Tu porfiria')).toBeTruthy();
  });

  it('with a profile, the home opens with the four tabs; a session ending sends back to sign-in', async () => {
    const services = createMemoryServices({ type: 'AIP' });
    await renderRouter(routes(services), { initialUrl: '/' });
    expect(screen.getByText('Pantalla de inicio')).toBeTruthy();
    // The tabs are the buttons with a selected state.
    const tabs = () => screen.getAllByRole('button').filter((b) => b.props.accessibilityState?.selected !== undefined);
    expect(tabs().map((tab) => within(tab).getByText(/^[A-Z][a-z]+$/).props.children)).toEqual(['Inicio', 'Registro', 'Cuidados', 'Perfil']);
    expect(screen.getByRole('button', { selected: true, name: /Inicio/ })).toBeTruthy();
    // The prototype's icons: house, bars, stethoscope and person (decision 21).
    for (const icon of ['home', 'log', 'care', 'profile']) expect(screen.getAllByTestId(`tab-icon-${icon}`, { includeHiddenElements: true }).length).toBeGreaterThan(0);

    await act(async () => fireEvent.press(screen.getByRole('button', { name: /Registro/ })));
    expect(screen.getByText('Registro del día')).toBeTruthy();
    expect(screen.getByRole('button', { selected: true, name: /Registro/ })).toBeTruthy();
    expect(tabs()).toHaveLength(4); // the bar stays

    await act(() => services.session.signOut());
    expect(screen.getByText('Entrar a PorphyApp')).toBeTruthy();
  });

  it('newer terms must be accepted before the app (RF-48)', async () => {
    const services: MemoryServices = {
      ...createMemoryServices({ type: 'AIP' }),
      content: createMemoryContentSource({ legal: { version: '2', versionLabel: '2', privacy: 'p', terms: 't' } }),
    };
    await renderRouter(routes(services), { initialUrl: '/' });
    expect(screen.getByText('Términos nuevos')).toBeTruthy();
  });

  it('the policy can be read without a session', async () => {
    await renderRouter(routes(createMemoryServices({ signedIn: false })), { initialUrl: '/legal' });
    expect(screen.getByText('Política de privacidad')).toBeTruthy();
  });

  describe('the email sign-in link', () => {
    const HOST = 'porphyapp-latam.firebaseapp.com';
    const ACTION = `https://${HOST}/__/auth/action?apiKey=AIzaX&mode=signIn&oobCode=OOB123&continueUrl=https://${HOST}&lang=es`;
    const LINK = `https://${HOST}/__/auth/links?link=${encodeURIComponent(ACTION)}`;

    it('arrives whole when it starts the app, and sign-in goes on to onboarding by itself', async () => {
      const services = createMemoryServices({ signedIn: false });
      services.session.sendEmailLink('ana@correo.pe');
      const to = emailLinkRoute(LINK, HOST)!; // what +native-intent does
      await renderRouter(routes(services, { 'sign-in-complete': SignInCompleteRoute }), { initialUrl: to });
      expect(services.session.completedWith).toEqual([LINK]);
      expect(await screen.findByText('Sobre ti')).toBeTruthy();
    });

    it('arrives whole when the app is already open', async () => {
      const services = createMemoryServices({ signedIn: false });
      services.session.sendEmailLink('ana@correo.pe');
      services.session.nextComplete({ status: 'failed', code: 'auth/network-request-failed' });
      await renderRouter(routes(services, { 'sign-in-complete': SignInCompleteRoute }), { initialUrl: '/' });
      expect(screen.getByText('Entrar a PorphyApp')).toBeTruthy();
      await act(async () => router.push(emailLinkRoute(LINK, HOST) as never));
      expect(services.session.completedWith).toEqual([LINK]);
      expect(await screen.findByText('No pudimos entrar')).toBeTruthy();
    });
  });
});
