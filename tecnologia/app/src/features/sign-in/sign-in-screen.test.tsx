import { fireEvent, render, screen } from '@testing-library/react-native';
import { CompleteSignInScreen } from './complete-sign-in-screen';
import { ServicesProvider } from '@/platform/services';
import { createMemoryServices } from '@/platform/services.memory';
import { SignInScreen } from './sign-in-screen';

jest.mock('expo-router', () => {
  const React = jest.requireActual<typeof import('react')>('react');
  const { Text } = jest.requireActual<typeof import('react-native')>('react-native');
  return { Link: ({ children }: { children: React.ReactNode }) => React.createElement(Text, null, children), useRouter: () => ({ replace: jest.fn() }) };
});

describe('SignInScreen', () => {
  it('offers Google and the email link, and confirms where the link went', async () => {
    const services = createMemoryServices({ signedIn: false });
    await render(
      <ServicesProvider services={services}>
        <SignInScreen />
      </ServicesProvider>,
    );
    // The prototype's order: Porphy and the name, the email link, then «o continúa con» Google, then the policy.
    const order = ['PorphyApp', 'de Porfirias Unidas Latinoamérica', 'Correo electrónico', 'Enviarme el enlace', 'o continúa con', 'Continuar con Google', 'Solo utilizamos tu correo electrónico de Google.'];
    const texts = screen.getAllByText(/./).map((n) => [n.props.children].flat().join(''));
    const positions = order.map((t) => texts.findIndex((x) => x === t));
    expect(positions.every((p) => p >= 0)).toBe(true);
    expect([...positions].sort((a, b) => a - b)).toEqual(positions);
    // The field's name only once: its label, no text above it.
    expect(texts.filter((x) => x === 'Correo electrónico')).toHaveLength(1);
    expect(screen.getByText('Continuar con Google')).toBeTruthy();
    expect(screen.getByText('Solo utilizamos tu correo electrónico de Google.')).toBeTruthy();
    expect(screen.getByText(/Al continuar aceptas la/)).toBeTruthy();
    expect(screen.getByText('política de privacidad')).toBeTruthy();

    await fireEvent.changeText(screen.getByLabelText('Correo electrónico'), 'ana@correo.pe');
    await fireEvent.press(screen.getByText('Enviarme el enlace'));
    expect(screen.getByText('Revisa tu correo')).toBeTruthy();
    expect(screen.getByText(/Abre el enlace que mandamos a/)).toBeTruthy();
    expect(screen.getByText('Reenviar el enlace')).toBeTruthy();
    expect(screen.getByText('Usar otro correo')).toBeTruthy();
    expect(screen.getByText('ana@correo.pe')).toBeTruthy();
  });

  it('says a problem in a banner that TalkBack reads', async () => {
    const services = createMemoryServices({ signedIn: false });
    await render(
      <ServicesProvider services={services}>
        <SignInScreen />
      </ServicesProvider>,
    );
    await fireEvent.changeText(screen.getByLabelText('Correo electrónico'), 'ana correo.pe');
    await fireEvent.press(screen.getByText('Enviarme el enlace'));
    expect(screen.getByRole('alert', { name: /correo/ })).toBeTruthy();
  });
});

describe('CompleteSignInScreen', () => {
  it('«Falta un paso» names the email field once, in the field', async () => {
    const services = createMemoryServices({ signedIn: false }); // no address waiting on this phone
    await render(
      <ServicesProvider services={services}>
        <CompleteSignInScreen fallbackLink="https://porphyapp.example/link" />
      </ServicesProvider>,
    );
    expect(await screen.findByText('Falta un paso')).toBeTruthy();
    expect(screen.getAllByText(/^Tu correo/)).toHaveLength(1);
    expect(screen.getByLabelText('Tu correo')).toBeTruthy();
  });
});
