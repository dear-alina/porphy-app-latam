import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { ServicesProvider } from '@/platform/services';
import { createMemoryServices, type MemoryServices } from '@/platform/services.memory';
import type { PorphyriaType } from '@/shared/domain/profile';
import { DRUG_LIST } from '@/platform/synthetic/library';
import { DrugLookupScreen } from './drug-lookup-screen';
import { acceptanceOf, isAccepted, PHRASES, searchDrugs } from './search';

jest.mock('expo-router', () => ({
  useRouter: () => ({ back: jest.fn(), canGoBack: () => true }),
  Redirect: ({ href }: { href: string }) => {
    const { Text } = jest.requireActual('react-native');
    return <Text>{`→ ${href}`}</Text>;
  },
}));

const names = (query: string) => searchDrugs(DRUG_LIST, query)?.map((h) => h.name);

describe('searching the list', () => {
  it('by active ingredient or brand, without accents or capitals', () => {
    expect(names('IBUPROFENO')).toEqual(['Ibuprofeno']);
    expect(names('advil')).toEqual(['Ibuprofeno']);
    expect(names('acido acetil')).toEqual(['Ácido acetilsalicílico']);
    expect(names(' ondansetron ')).toEqual(['Ondansetrón']);
  });
  it('waits for two letters, and says nothing matches', () => {
    expect(names('i')).toBeUndefined();
    expect(names('zzz')).toEqual([]);
  });
  it('the phrases are asked again with another wording or another list', () => {
    const accepted = acceptanceOf({ ...DRUG_LIST, version: '2026-10' });
    expect(isAccepted(null, DRUG_LIST)).toBe(false);
    expect(isAccepted(accepted, DRUG_LIST)).toBe(false);
    expect(isAccepted({ ...acceptanceOf(DRUG_LIST), phrases: '0' }, DRUG_LIST)).toBe(false);
    expect(isAccepted(acceptanceOf(DRUG_LIST), DRUG_LIST)).toBe(true);
  });
});

describe('the drug lookup', () => {
  const open = async (type: PorphyriaType, setup?: (s: MemoryServices) => void) => {
    const services = createMemoryServices({ type });
    setup?.(services);
    await render(
      <ServicesProvider services={services}>
        <DrugLookupScreen />
      </ServicesProvider>,
    );
    return services;
  };
  const accepted = (s: MemoryServices) => s.keyValue.set('drugs.accepted', acceptanceOf(DRUG_LIST));
  const tick = (text: string) => act(async () => fireEvent.press(screen.getByRole('checkbox', { name: text })));

  it('AIP, the first time: «Buscar en la lista» waits for the three phrases', async () => {
    const services = await open('AIP');
    await tick(PHRASES[0]);
    await tick(PHRASES[1]);
    expect(screen.getByRole('button', { name: 'Buscar en la lista' })).toBeDisabled();
    expect(screen.getByText('Marca las tres para seguir.')).toBeTruthy();
    await tick(PHRASES[2]);
    await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Buscar en la lista' })));
    expect(screen.getByLabelText('Nombre del medicamento')).toBeTruthy();
    expect(services.keyValue.get('drugs.accepted')).toEqual({ phrases: '1', list: '2026-12' });
  });

  it('another version of the list asks for the three again, unticked', async () => {
    await open('AIP', (s) => s.keyValue.set('drugs.accepted', { phrases: '1', list: '2026-10' }));
    for (const p of PHRASES) expect(screen.getByRole('checkbox', { name: p })).not.toBeChecked();
  });

  it('the classes with their meaning, and the whole list in the browser without data of the person', async () => {
    const services = await open('VP');
    await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Qué significan las clases' })));
    expect(screen.getByText('Porfirinogénico')).toBeTruthy();
    await act(async () => fireEvent.press(screen.getByRole('link', { name: 'Porphyria Drug List. Ver la lista completa' })));
    expect((services.browser as unknown as { opened: string[] }).opened).toEqual([DRUG_LIST.listUrl]);
  });

  it('a result shows what the list says, the amber box, and asks nothing to the network', async () => {
    const network = jest.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('no network'));
    const services = await open('AIP', accepted);
    await act(async () => fireEvent.changeText(screen.getByLabelText('Nombre del medicamento'), 'ibuprofeno'));
    expect(screen.getByText('Ibuprofeno')).toBeTruthy();
    expect(screen.getByText('Probablemente no porfirinogénico')).toBeTruthy();
    expect(screen.getByText('Advil · Brufen · Motrin')).toBeTruthy();
    expect(screen.getByText('Clasificación: Porphyria Drug List · PNP · lista de diciembre de 2026')).toBeTruthy();
    expect(screen.getByText('No estar en la lista no es lo mismo que ser seguro.')).toBeTruthy();
    expect(network).not.toHaveBeenCalled();
    expect(JSON.stringify(services.keyValue.get('drugs.accepted'))).not.toContain('ibuprofeno');
    network.mockRestore();
  });

  it('not in the list', async () => {
    await open('AIP', accepted);
    await act(async () => fireEvent.changeText(screen.getByLabelText('Nombre del medicamento'), 'zzz'));
    expect(screen.getByText('No está en la lista. Eso no quiere decir que sea seguro: pregúntale a tu especialista.')).toBeTruthy();
    await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Borrar' })));
    expect(screen.queryByText(/No está en la lista/)).toBeNull();
  });

  it('EPP never reaches it, not even from a link', async () => {
    await open('EPP', accepted);
    expect(screen.getByText('→ /home')).toBeTruthy();
  });
});
