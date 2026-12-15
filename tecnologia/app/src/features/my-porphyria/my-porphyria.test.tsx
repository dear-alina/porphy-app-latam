import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { ServicesProvider } from '@/platform/services';
import { createMemoryServices, type MemoryServices } from '@/platform/services.memory';
import { INFO_TEXTS } from '@/platform/synthetic/library';
import type { PorphyriaType } from '@/shared/domain/profile';
import { MyPorphyriaScreen } from './my-porphyria-screen';

jest.mock('expo-router', () => ({ useRouter: () => ({ back: jest.fn(), replace: jest.fn(), canGoBack: () => true }) }));

const open = async (type: PorphyriaType, setup?: (s: MemoryServices) => void) => {
  const services = createMemoryServices({ type });
  setup?.(services);
  await render(
    <ServicesProvider services={services}>
      <MyPorphyriaScreen />
    </ServicesProvider>,
  );
  return services;
};
const press = (name: string | RegExp) => act(async () => fireEvent.press(screen.getByRole('button', { name })));
const VIDEO = 'Ver el vídeo: Porfiria: entre el desconocimiento médico y el estigma social. 6:56 · Necesita conexión.';

describe('only what is for their type', () => {
  it('EPP: «Cutánea», its name, «EPP · gen FECH», its triggers and only texts that declare EPP', async () => {
    await open('EPP');
    expect(screen.getByText('Cutánea')).toBeTruthy();
    expect(screen.getByRole('header', { name: 'Protoporfiria eritropoyética' })).toBeTruthy();
    expect(screen.getByText('EPP · gen FECH')).toBeTruthy();
    expect(screen.getByText('Desencadenantes conocidos')).toBeTruthy();
    for (const t of INFO_TEXTS) {
      const shown = screen.queryByRole('header', { name: t.title }) !== null;
      if (t.types.includes('EPP')) expect(shown).toBe(true);
      else if (shown) expect(INFO_TEXTS.some((o) => o.title === t.title && o.types.includes('EPP'))).toBe(true);
    }
    expect(screen.queryByText('Información general de la familia')).toBeNull();
    expect(screen.queryByText(/muestra/i)).toBeNull();
  });

  it('cutaneous without a diagnosis: «Sobre la porfiria cutánea», the family’s texts and no pill', async () => {
    const services = await open('cutaneous-general');
    expect(screen.getByRole('header', { name: 'Sobre la porfiria cutánea' })).toBeTruthy();
    expect(screen.getByText('Información general de la familia')).toBeTruthy();
    expect(screen.queryByText(/ · gen /)).toBeNull();
    const { texts } = services.content.typeInfo('cutaneous-general');
    expect(texts.length).toBeGreaterThan(0);
    expect(texts.every((t) => t.types.includes('cutaneous'))).toBe(true);
    for (const t of texts) expect(screen.getByRole('header', { name: t.title })).toBeTruthy();
  });
});

it('each text with its source, «Revisado el 15 de noviembre de 2026» and «Más en porfiria.lat» to its type’s page, and the version', async () => {
  const services = await open('AIP');
  expect(screen.getAllByText('Porfirias Unidas Latinoamérica · porfiria.lat · Revisado el 15 de noviembre de 2026').length).toBeGreaterThan(0);
  await act(async () => fireEvent.press(screen.getAllByRole('link', { name: /Más en porfiria.lat/ })[0]));
  expect(services.browser.opened).toEqual(['https://www.porfiria.lat/pai']);
  expect(screen.getByText('Versión del contenido: 2026-12')).toBeTruthy();
});

describe('the type’s videos', () => {
  it('with connection it plays inside the app, at an address without the person’s data', async () => {
    const services = await open('AIP');
    await press(VIDEO);
    expect(screen.getByLabelText('Vídeo: Porfiria: entre el desconocimiento médico y el estigma social')).toBeTruthy();
    expect(services.video.played).toEqual(['https://porphyapp-latam.web.app/contenido/videos/porfiria-desconocimiento-y-estigma.mp4']);
  });

  it('in airplane mode: «Sin conexión. Prueba cuando tengas internet.»', async () => {
    const services = await open('AIP', (s) => s.appInfo.setOnline(false));
    await press(VIDEO);
    expect(screen.getByText('Sin conexión. Prueba cuando tengas internet.')).toBeTruthy();
    expect(services.video.played).toEqual([]);
  });

  it('with the videos off, there is no section', async () => {
    await open('AIP', (s) => s.localDb.seed('app-config/current', { features: { videos: false } }));
    expect(screen.queryByText('Vídeos')).toBeNull();
  });
});

it('«Biblioteca» and «Especialistas» open porfiria.lat inside the app, with nothing of the person', async () => {
  const services = await open('PCT');
  await press(/^Biblioteca/);
  await press(/^Especialistas/);
  expect(services.browser.opened).toEqual(['https://www.porfiria.lat/porfiria', 'https://www.porfiria.lat/app']);
  expect(services.browser.opened.join(' ')).not.toMatch(/PCT|synthetic|Paciente|correo/);
});
