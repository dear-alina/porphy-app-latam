import { screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import { Text } from 'react-native';
import { AppShell } from '@/app/_layout';
import Index from '@/app/index';
import OnboardingIndex from '@/app/onboarding/index';
import SignInCompleteRoute from '@/app/sign-in-complete';
import { emailLinkRoute } from '@/features/sign-in';
import { createMemoryServices } from '@/platform/services.memory';

// The fonts never finish loading here, as on a slow phone right after a cold start. The app must still
// mount its navigator on the first render, or the link that opened it is lost (bug of 03-12-2026: the
// email link reopened «Revisa tu correo» because Xiaomi had killed the app in the background).
jest.mock('expo-font', () => ({ ...jest.requireActual('expo-font'), useFonts: () => [false, null] }));

const HOST = 'porphyapp-latam.firebaseapp.com';
const ACTION = `https://${HOST}/__/auth/action?apiKey=AIzaX&mode=signIn&oobCode=OOB123&continueUrl=https://${HOST}&lang=es`;
const LINK = `https://${HOST}/__/auth/links?link=${encodeURIComponent(ACTION)}`;

it('a cold start from the email link completes the sign-in even while the fonts load', async () => {
  const services = createMemoryServices({ signedIn: false });
  await services.session.sendEmailLink('ana@correo.pe');
  const label = (text: string) =>
    function Screen() {
      return <Text>{text}</Text>;
    };
  await renderRouter(
    {
      _layout: () => <AppShell services={services} />,
      index: Index,
      '(app)/home': label('Pantalla de inicio'),
      '(app)/log': label('Registro del día'),
      'onboarding/index': OnboardingIndex,
      'onboarding/about-you': label('Sobre ti'),
      'onboarding/your-porphyria': label('Tu porfiria'),
      'onboarding/terms': label('Política y términos'),
      'renew-terms': label('Términos nuevos'),
      'sign-in': label('Entrar a PorphyApp'),
      'sign-in-complete': SignInCompleteRoute,
      legal: label('Política de privacidad'),
    },
    { initialUrl: emailLinkRoute(LINK, HOST)! }, // what +native-intent does on a cold start
  );
  expect(services.session.completedWith).toEqual([LINK]);
  expect(await screen.findByText('Sobre ti')).toBeTruthy();
});
