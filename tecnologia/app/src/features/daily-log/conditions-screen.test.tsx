import { fireEvent, render, screen, within } from '@testing-library/react-native';
import { ServicesProvider } from '@/platform/services';
import { createMemoryServices, syntheticProfile, type MemoryServices } from '@/platform/services.memory';
import type { PorphyriaType } from '@/shared/domain/profile';
import { Text } from 'react-native';
import { LogScreen } from './log-screen';
import { useConditions } from './use-conditions';

const NOW = new Date(2026, 11, 4, 10).getTime(); // viernes 4 de diciembre de 2026
const UID = 'synthetic-patient-01';

async function renderLog(type: PorphyriaType, otherConditions: string[] = []): Promise<MemoryServices> {
  const s = createMemoryServices({ type, clock: { now: () => NOW } });
  s.localDb.seed(`patients/${UID}`, { ...syntheticProfile(type), otherConditions });
  await render(
    <ServicesProvider services={s}>
      <LogScreen />
    </ServicesProvider>,
  );
  return s;
}

const press = (label: string | RegExp) => fireEvent.press(screen.getByLabelText(label));
const pressText = (text: string | RegExp) => fireEvent.press(screen.getByText(text));

describe('other conditions on the log', () => {
  it('a condition from onboarding has its card under «Mi porfiria»', async () => {
    await renderLog('AIP', ['diabetes']);
    expect(screen.getByText('Mi porfiria')).toBeTruthy();
    expect(screen.getByText('Diabetes')).toBeTruthy();
    expect(screen.getByLabelText('Diabetes: Sí, algunos')).toBeTruthy();
  });

  it('the log and another reader of the list seed the onboarding conditions once', async () => {
    const s = createMemoryServices({ type: 'AIP', clock: { now: () => NOW } });
    s.localDb.seed(`patients/${UID}`, { ...syntheticProfile('AIP'), otherConditions: ['diabetes', 'Asma'] });
    function Reader() {
      useConditions();
      return null;
    }
    await render(
      <ServicesProvider services={s}>
        <Reader />
        <LogScreen />
      </ServicesProvider>,
    );
    let docs: string[] = [];
    s.localDb.observeCollection(
      `patients/${UID}/conditions`,
      (d) => (docs = [...d.keys()]),
      () => {},
    )();
    expect(docs.sort()).toEqual(['cond-asma', 'cond-diabetes']);
    expect(screen.getAllByText('Diabetes')).toHaveLength(1);
  });

  it('a failed read of the list seeds nothing', async () => {
    const s = createMemoryServices({ type: 'AIP', clock: { now: () => NOW } });
    s.localDb.seed(`patients/${UID}`, { ...syntheticProfile('AIP'), otherConditions: ['diabetes'] });
    const set = jest.spyOn(s.localDb, 'set');
    const observeCollection = s.localDb.observeCollection.bind(s.localDb);
    jest.spyOn(s.localDb, 'observeCollection').mockImplementation(((path: string, listener: never, onError: (e: Error) => void) => {
      if (path.endsWith('/conditions')) {
        onError(new Error('permission-denied'));
        return () => {};
      }
      return observeCollection(path, listener, onError as never);
    }) as never);
    function Reader() {
      const { conditions } = useConditions();
      return <Text>{conditions === null ? 'reading' : `list:${conditions.length}`}</Text>;
    }
    await render(
      <ServicesProvider services={s}>
        <Reader />
      </ServicesProvider>,
    );
    expect(screen.getByText('list:0')).toBeTruthy();
    expect(set.mock.calls.filter(([path]) => String(path).includes('/conditions/'))).toHaveLength(0);
  });

  it('without other conditions the porphyria has no label', async () => {
    await renderLog('AIP');
    expect(screen.queryByText('Mi porfiria')).toBeNull();
    expect(screen.getByText('Añadir una enfermedad')).toBeTruthy();
  });

  it('without a diagnosis the porphyria reads «Porfiria (en estudio)»', async () => {
    await renderLog('hepatic-general', ['Asma']);
    expect(screen.getByText('Porfiria (en estudio)')).toBeTruthy();
  });

  it('adds a condition with its color', async () => {
    await renderLog('AIP');
    await pressText('Añadir una enfermedad');
    expect(screen.getByText('Otra enfermedad con la que vives. Se guarda en Mi perfil y sale en tu tarjeta de urgencias.')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Añadir' }).props.accessibilityState.disabled).toBe(true);
    await fireEvent.changeText(screen.getByLabelText('Nombre de la enfermedad'), 'asma');
    // Each color is a radio with its name and its state, not only a dot.
    for (const name of ['Durazno', 'Miel', 'Menta', 'Cielo', 'Rosa', 'Arena']) expect(screen.getByRole('radio', { name })).toBeTruthy();
    await press('Cielo');
    expect(screen.getByRole('radio', { name: 'Cielo', selected: true })).toBeTruthy();
    await pressText('Añadir');
    expect(screen.getByText('Asma')).toBeTruthy();
    expect(screen.getByText('Enfermedad añadida')).toBeTruthy();
    expect(screen.getByLabelText('Asma: Sí, algunos').props.accessibilityState.selected).toBe(true);
  });

  it('one already in the list is not added twice', async () => {
    await renderLog('AIP', ['Diabetes']);
    await pressText('Añadir una enfermedad');
    await fireEvent.changeText(screen.getByLabelText('Nombre de la enfermedad'), 'Diabetes');
    await pressText('Añadir');
    expect(screen.getByText('Ya está en tu lista')).toBeTruthy();
    expect(screen.getAllByText('Diabetes')).toHaveLength(1);
  });

  it('a symptom of the condition stays in its card, with no suggestions', async () => {
    await renderLog('VP', ['Diabetes']);
    await press('Diabetes: Sí, algunos');
    const card = () => screen.getByText('Diabetes').parent!.parent!;
    await fireEvent.press(within(card()).getByText('Añadir un síntoma'));
    expect(screen.getByText('Para Diabetes. Ponle el nombre que le dirías a tu médico.')).toBeTruthy();
    expect(screen.queryByText('Sugeridos')).toBeNull();
    await fireEvent.changeText(screen.getByLabelText('Nombre'), 'Sed');
    await pressText('Sí o no');
    await pressText('Añadir');
    expect(within(card()).getByText('Sed')).toBeTruthy();
    await fireEvent.press(screen.getAllByText('Sí, algunos')[0]); // the porphyria's answer, the first card
    expect(screen.getAllByText('Sed')).toHaveLength(1);
  });

  it('a day with only another condition has no colour', async () => {
    await renderLog('AIP', ['Diabetes']);
    await press('Diabetes: Sin síntomas');
    await fireEvent.press(screen.getByRole('button', { name: 'Guardar hoy' }));
    expect(screen.getByLabelText('4 de diciembre, solo otras enfermedades')).toBeTruthy();
  });
});
