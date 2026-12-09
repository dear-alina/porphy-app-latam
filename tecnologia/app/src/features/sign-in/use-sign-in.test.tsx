import { act, renderHook } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { createMemoryKeyValue } from '@/platform/key-value.memory';
import { createMemoryServices, type MemoryServices } from '@/platform/services.memory';
import { ServicesContext } from '@/platform/use-services';
import { useCompleteSignIn } from './use-complete-sign-in';
import { useSignIn } from './use-sign-in';

const LINK = 'https://porphyapp-latam.firebaseapp.com/__/auth/links?link=x';

function wrapperFor(services: MemoryServices) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return <ServicesContext.Provider value={services}>{children}</ServicesContext.Provider>;
  };
}

async function signIn(services = createMemoryServices({ signedIn: false })) {
  return { services, ...(await renderHook(() => useSignIn(), { wrapper: wrapperFor(services) })) };
}

describe('useSignIn', () => {
  it('signs in with Google (RF-01)', async () => {
    const { result, services } = await signIn();
    await act(() => result.current.continueWithGoogle());
    expect(services.session.current()).not.toBeNull();
    expect(result.current.error).toBeNull();
  });

  it('treats closing the Google picker as no error', async () => {
    const { result, services } = await signIn();
    services.session.nextGoogle({ status: 'cancelled' });
    await act(() => result.current.continueWithGoogle());
    expect(services.session.current()).toBeNull();
    expect(result.current.error).toBeNull();
  });

  it('says calmly when Google fails, without codes', async () => {
    const { result, services } = await signIn();
    services.session.nextGoogle({ status: 'failed', code: 'auth/network-request-failed' });
    await act(() => result.current.continueWithGoogle());
    expect(result.current.error).toMatch(/internet/);
  });

  it('does not ask for a link with a mistyped address', async () => {
    const { result, services } = await signIn();
    await act(() => result.current.setEmail('ana@correo'));
    await act(() => result.current.sendLink());
    expect(result.current.error).toMatch(/correo válido/);
    expect(services.session.sentTo).toEqual([]);
  });

  it('sends the link to the normalized address and remembers it on the phone', async () => {
    const keyValue = createMemoryKeyValue();
    const services = createMemoryServices({ signedIn: false, keyValue });
    const first = await signIn(services);
    await act(() => first.result.current.setEmail(' Ana@Correo.PE '));
    await act(() => first.result.current.sendLink());
    expect(services.session.sentTo).toEqual(['ana@correo.pe']);
    expect(first.result.current.sentTo).toBe('ana@correo.pe');

    // Closing and opening the app keeps the "check your email" step.
    await act(() => first.unmount());
    const second = await signIn(services);
    expect(second.result.current.sentTo).toBe('ana@correo.pe');
  });

  it('resends the link and can switch to another address', async () => {
    const { result, services } = await signIn();
    await act(() => result.current.setEmail('ana@correo.pe'));
    await act(() => result.current.sendLink());
    await act(() => result.current.resend());
    expect(services.session.sentTo).toEqual(['ana@correo.pe', 'ana@correo.pe']);
    expect(result.current.notice).toBe('Te mandamos un enlace nuevo.');

    await act(() => result.current.changeEmail());
    expect(result.current.sentTo).toBeNull();
  });
});

describe('useCompleteSignIn', () => {
  async function complete(services: MemoryServices, link = LINK) {
    return renderHook(() => useCompleteSignIn(link), { wrapper: wrapperFor(services) });
  }

  it('completes the link with the address saved on this phone', async () => {
    const services = createMemoryServices({ signedIn: false });
    await services.session.sendEmailLink('ana@correo.pe');
    await complete(services);
    expect(services.session.current()).not.toBeNull();
    expect(services.session.pendingEmail()).toBeNull();
  });

  it('asks for the address when the link opens on another phone', async () => {
    const services = createMemoryServices({ signedIn: false });
    const { result } = await complete(services);
    expect(result.current.step).toBe('needsEmail');

    await act(() => result.current.setEmail('ana@correo.pe'));
    await act(() => result.current.confirmEmail());
    expect(services.session.current()).not.toBeNull();
  });

  it('asks for a new link when this one expired', async () => {
    const services = createMemoryServices({ signedIn: false });
    await services.session.sendEmailLink('ana@correo.pe');
    services.session.nextComplete({ status: 'failed', code: 'auth/invalid-action-code' });
    const { result } = await complete(services);
    expect(result.current.step).toBe('failed');
    expect(result.current.expired).toBe(true);
    expect(result.current.error).toBe('Este enlace ya no sirve. Pide uno nuevo.');
    expect(services.session.current()).toBeNull();
  });

  it('does not try to sign in without a link', async () => {
    const services = createMemoryServices({ signedIn: false });
    const { result } = await complete(services, '');
    expect(result.current.step).toBe('failed');
    expect(services.session.current()).toBeNull();
  });

  it('shows once why the phone was left as new: «Tu cuenta se borró.» or the session closed elsewhere', async () => {
    const services = createMemoryServices({ signedIn: false });
    services.keyValue.set('access.notice', 'deleted');
    const { result } = await signIn(services);
    expect(result.current.notice).toBe('Tu cuenta se borró.');
    expect(services.keyValue.get('access.notice')).toBeNull();
    const other = createMemoryServices({ signedIn: false });
    other.keyValue.set('access.notice', 'closed');
    expect((await signIn(other)).result.current.notice).toBe('Se cerró tu sesión desde otro celular.');
  });
});
