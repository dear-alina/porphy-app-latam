import { act, fireEvent, render, renderHook, screen, within } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { createMemoryKeyValue } from '@/platform/key-value.memory';
import { createMemoryServices, type MemoryServices } from '@/platform/services.memory';
import { ServicesContext } from '@/platform/use-services';
import { AboutYouScreen } from './about-you-screen';
import { AcceptTermsScreen } from './accept-terms-screen';
import { createOnboardingDraftStore } from './onboarding-draft-store';
import { useAboutYou } from './use-about-you';
import { CLOUD_COPY_FAILED, useAcceptTerms } from './use-accept-terms';
import { useYourPorphyria } from './use-your-porphyria';

jest.mock('expo-router', () => ({ useRouter: () => ({ push: jest.fn(), back: jest.fn(), replace: jest.fn(), canGoBack: () => false }) }));

// 2 December 2026, 12:00 local time.
const NOW = new Date(2026, 11, 2, 12).getTime();

function setup(opts: { syncEnabled?: boolean } = {}) {
  const services = createMemoryServices({ clock: { now: () => NOW }, syncEnabled: opts.syncEnabled ?? false });
  const wrapper = function Wrapper({ children }: { children: ReactNode }) {
    return <ServicesContext.Provider value={services}>{children}</ServicesContext.Provider>;
  };
  return { services, wrapper };
}

async function fillAboutYou(services: MemoryServices) {
  createOnboardingDraftStore(services.keyValue).update({
    role: 'patient',
    givenNames: 'Ana',
    familyNames: 'Quispe',
    birthDate: '07/03/1990',
    sex: 'female',
    divisions: ['08', '0801', '080101'],
  });
}

describe('onboarding draft', () => {
  it('survives closing and reopening the app', () => {
    const kv = createMemoryKeyValue();
    createOnboardingDraftStore(kv).update({ givenNames: 'Ana', step: 'your-porphyria' });
    const reopened = createOnboardingDraftStore(kv).read();
    expect(reopened.givenNames).toBe('Ana');
    expect(reopened.step).toBe('your-porphyria');
  });
});

describe('«Sobre ti»', () => {
  it('a caregiver cannot go on (RF-05)', async () => {
    const { wrapper } = setup();
    const { result } = await renderHook(() => useAboutYou(), { wrapper });
    await act(() => result.current.setRole('caregiver'));
    expect(result.current.stop).toBe('caregiver');
    expect(result.current.canContinue).toBe(false);
  });

  it('chains the lists and empties the lower levels when one changes', async () => {
    const { wrapper } = setup();
    const { result } = await renderHook(() => useAboutYou(), { wrapper });
    await act(() => result.current.setRole('patient'));
    await act(() => result.current.setDivision(0, '08')); // Cusco
    expect(result.current.levels[1].options.every((p) => p.code.startsWith('08'))).toBe(true);
    await act(() => result.current.setDivision(1, '0801'));
    await act(() => result.current.setDivision(2, '080101'));
    await act(() => result.current.setDivision(0, '15')); // Lima
    expect(result.current.draft.divisions).toEqual(['15']);
    expect(result.current.levels[2].enabled).toBe(false);
  });

  it('stops an underage person (RF-06) and goes on with an adult', async () => {
    const { wrapper, services } = setup();
    await fillAboutYou(services);
    const { result } = await renderHook(() => useAboutYou(), { wrapper });
    expect(result.current.canContinue).toBe(true);

    await act(() => result.current.setBirthDate('03122008'));
    expect(result.current.draft.birthDate).toBe('03/12/2008');
    expect(result.current.stop).toBe('underage');

    await act(() => result.current.setBirthDate('07031990'));
    await act(() => result.current.continue());
    expect(result.current.draft.step).toBe('your-porphyria');
  });

  it('the screen says what is missing and has no Continue for a caregiver', async () => {
    const { services } = setup();
    await render(
      <ServicesContext.Provider value={services}>
        <AboutYouScreen />
      </ServicesContext.Provider>,
    );
    expect(screen.getByText('Tu nombre y tu fecha de nacimiento salen en tu tarjeta de urgencias.')).toBeTruthy();
    expect(screen.getByLabelText('Paso 1 de 2')).toBeTruthy();
    expect(screen.getByText('Paso 1 de 2', { includeHiddenElements: true })).toBeTruthy(); // seen under the bar (read once, by the bar), before the title (decision 21)
    expect(screen.getByText(/Entraste con paciente.sintetico@correo.pe/)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Continuar' })).toBeDisabled();
    expect(screen.getByText(/Falta: quién usará la app/)).toBeTruthy();

    await fireEvent.press(screen.getByText('Yo soy el usuario'));
    expect(screen.getByText(/Falta: nombres, apellidos/)).toBeTruthy();
    // The sex in two pills, without «Prefiero no decirlo» (decision 19).
    for (const name of ['Femenino', 'Masculino']) expect(screen.getByRole('radio', { name })).toBeTruthy();
    expect(screen.queryByRole('radio', { name: 'Prefiero no decirlo' })).toBeNull();

    await fireEvent.press(screen.getByText('Alguien que cuido'));
    // A notice that asks for something: a banner that TalkBack reads, not the old lavender box.
    expect(screen.getByRole('alert', { name: /Pronto podrás usarla como cuidador/ })).toBeTruthy();
    expect(screen.queryByText('Continuar')).toBeNull();
  });
});

describe('the birth date field', () => {
  it('shows the age rule as the field error, with the same text', async () => {
    const { services } = setup();
    createOnboardingDraftStore(services.keyValue).update({ role: 'patient', givenNames: 'Ana', familyNames: 'Quispe', birthDate: '03/12/2008', sex: 'female' });
    await render(
      <ServicesContext.Provider value={services}>
        <AboutYouScreen />
      </ServicesContext.Provider>,
    );
    expect(screen.getByText(/^Necesitas tener \d+ años o más\.$/)).toBeTruthy();
    expect(screen.getByLabelText('Fecha de nacimiento: día').props.accessibilityHint).toMatch(/Necesitas tener \d+ años o más/);
    expect(screen.getByText('* Obligatorio')).toBeTruthy();
  });
});

describe('«Falta» takes the person to the field', () => {
  it('with the department missing, it opens its list', async () => {
    const { services } = setup();
    createOnboardingDraftStore(services.keyValue).update({ role: 'patient', givenNames: 'Ana', familyNames: 'Quispe', birthDate: '07/03/1990', sex: 'female' });
    await render(
      <ServicesContext.Provider value={services}>
        <AboutYouScreen />
      </ServicesContext.Provider>,
    );
    expect(screen.getByText('Falta: departamento, provincia')).toBeTruthy();
    expect(screen.queryByLabelText('Buscar departamento')).toBeNull();
    await fireEvent.press(screen.getByText('Falta: departamento, provincia'));
    expect(screen.getByLabelText('Buscar departamento')).toBeTruthy();
  });
});

describe('«Tu porfiria»', () => {
  it('with a diagnosis and «No recuerdo»', async () => {
    const { wrapper, services } = setup();
    await fillAboutYou(services);
    const { result } = await renderHook(() => useYourPorphyria(), { wrapper });
    await act(() => result.current.setDiagnosed(true));
    await act(() => result.current.setType('AIP'));
    await act(() => result.current.setYear('2015'));
    await act(() => result.current.setYearUnknown(true));
    expect(result.current.draft.year).toBe('');
    await act(() => result.current.setTests(['biochemical']));
    expect(result.current.canContinue).toBe(true);
  });

  it('an impossible year keeps Continue off', async () => {
    const { wrapper, services } = setup();
    await fillAboutYou(services);
    const { result } = await renderHook(() => useYourPorphyria(), { wrapper });
    await act(() => result.current.setDiagnosed(true));
    await act(() => result.current.setType('AIP'));
    await act(() => result.current.setYear('2030'));
    await act(() => result.current.setTests(['genetic']));
    expect(result.current.canContinue).toBe(false);
    expect(result.current.missingLine).toBe('Revisa: año del diagnóstico');
    // Nothing under the field while typing; it says why once the field is left.
    expect(result.current.yearError).toBeNull();
    await act(() => result.current.leaveYear());
    expect(result.current.yearError).toMatch(/^Ese año todavía no llega\. Escribe \d{4} o antes\.$/);
  });

  it('without a diagnosis, the family; other conditions never block', async () => {
    const { wrapper, services } = setup();
    await fillAboutYou(services);
    const { result } = await renderHook(() => useYourPorphyria(), { wrapper });
    await act(() => result.current.setDiagnosed(false));
    await act(() => result.current.setFamily('cutaneous'));
    await act(() => result.current.setHasOtherConditions(true));
    await act(() => result.current.setCondition(0, 'Hipotiroidismo'));
    await act(() => result.current.addCondition());
    await act(() => result.current.setCondition(1, 'Asma'));
    expect(result.current.draft.otherConditions).toEqual(['Hipotiroidismo', 'Asma']);
    expect(result.current.canContinue).toBe(true);
  });
});

describe('accepting the terms', () => {
  async function readyToAccept(syncEnabled = false) {
    const ctx = setup({ syncEnabled });
    await fillAboutYou(ctx.services);
    createOnboardingDraftStore(ctx.services.keyValue).update({ diagnosed: true, type: 'HCP', year: '2018', tests: ['genetic'], step: 'terms' });
    const hook = await renderHook(() => useAcceptTerms(null), { wrapper: ctx.wrapper });
    return { ...ctx, ...hook };
  }

  it('«Acepto» does nothing until the end of the texts is reached', async () => {
    const { result, services } = await readyToAccept();
    expect(result.current.canAccept).toBe(false);
    await act(() => result.current.accept());
    expect(services.localDb.uploaded).toBe(0);
    expect(createOnboardingDraftStore(services.keyValue).read().step).toBe('terms'); // nothing saved, the draft stays
    await act(() => result.current.markReachedEnd());
    expect(result.current.canAccept).toBe(true);
  });

  it('if the copy cannot be turned on, nothing is saved and «Acepto» works again', async () => {
    const { result, services } = await readyToAccept();
    jest.spyOn(services.cloudSync, 'enable').mockRejectedValueOnce(new Error('offline'));
    await act(() => result.current.setCloudCopy(true));
    await act(() => result.current.markReachedEnd());
    await act(() => result.current.accept());
    expect(result.current.error).toBe(CLOUD_COPY_FAILED);
    expect(result.current.busy).toBe(false);
    expect(result.current.canAccept).toBe(true);
    expect(createOnboardingDraftStore(services.keyValue).read().step).toBe('terms'); // nothing saved yet

    await act(() => result.current.setCloudCopy(false)); // goes on without the copy
    expect(result.current.error).toBeNull();
    await act(() => result.current.accept());
    expect(createOnboardingDraftStore(services.keyValue).read().step).toBe('about-you'); // saved, draft cleared
  });

  it('the sheet keeps the copy box in view and shows a readable version', async () => {
    const { services } = await readyToAccept();
    await render(
      <ServicesContext.Provider value={services}>
        <AcceptTermsScreen />
      </ServicesContext.Provider>,
    );
    expect(screen.getByText('Guardar una copia en la nube')).toBeTruthy();
    expect(within(screen.getByTestId('legal-texts')).queryByText('Guardar una copia en la nube')).toBeNull();
    expect(screen.getByText(/Versión provisional · diciembre de 2026/)).toBeTruthy();
    expect(screen.queryByText(/0-provisional/)).toBeNull();
  });

  it('without the copy, the profile stays on the phone and nothing is uploaded (EQ-02)', async () => {
    const { result, services } = await readyToAccept();
    expect(result.current.cloudCopy).toBe(false);
    await act(() => result.current.markReachedEnd());
    await act(() => result.current.accept());
    services.localDb.goOnline();
    expect(services.localDb.uploaded).toBe(0);
    expect(services.cloudSync.isEnabled()).toBe(false);
    expect(createOnboardingDraftStore(services.keyValue).read().step).toBe('about-you'); // the draft is cleared
  });

  it('with the copy, the authorization is dated and the profile is uploaded', async () => {
    const { result, services } = await readyToAccept();
    await act(() => result.current.setCloudCopy(true));
    await act(() => result.current.markReachedEnd());
    await act(() => result.current.accept());
    services.localDb.goOnline();
    expect(services.cloudSync.isEnabled()).toBe(true);
    expect(services.localDb.uploaded).toBe(1);

    let saved: { cloudCopyAuthorizedAt: number | null; termsAccepted: { version: string } } | null = null;
    services.localDb.observeDoc<typeof saved>(
      `patients/${services.session.uid()}`,
      (doc) => (saved = doc),
      () => {},
    );
    expect(saved!.cloudCopyAuthorizedAt).toBe(NOW);
    expect(saved!.termsAccepted.version).toBe(services.content.legalTexts().version);
    // The session's email lives in memory only: it is not in the profile.
    expect(JSON.stringify(saved)).not.toContain('@');
  });
});
