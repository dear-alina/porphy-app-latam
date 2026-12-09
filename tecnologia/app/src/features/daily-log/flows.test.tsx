import { act, fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactTestRendererJSON } from 'react-test-renderer';
import { ServicesProvider } from '@/platform/services';
import { createMemoryServices, syntheticProfile } from '@/platform/services.memory';
import type { PorphyriaType } from '@/shared/domain/profile';
import { emptyDay, withValue } from './daily-entry';
import { createDayStore } from './day-store';
import { LogScreen } from './log-screen';

// The log of each of the eleven profiles, as the prototype's LOG-V2 draws it for that type (task 8.1).
const NOW = new Date(2026, 11, 4, 10).getTime(); // viernes 4 de diciembre de 2026
const UID = 'synthetic-patient-01';

type Flow = {
  light: 'none' | 'time' | 'glass';
  skin: string[]; // the «Piel» fields
  symptoms: string[]; // under «Otros síntomas» or «Síntomas»
  suggestions: string[];
  lesion: string | null; // the noun, null: no lesions
};

const ACUTE: Flow = { light: 'none', skin: [], symptoms: ['Dolor abdominal', 'Color de la orina', 'Cansancio'], suggestions: [], lesion: null };
const VP: Flow = { ...ACUTE, suggestions: ['Dolor de espalda, brazos o piernas', 'Dolor de cabeza'], lesion: 'lesión' };
const EPP: Flow = { light: 'glass', skin: ['Cuánto ardor', 'Tiempo hasta el hormigueo'], symptoms: [], suggestions: ['Picazón'], lesion: 'reacción de ardor' };
const CEP: Flow = { light: 'time', skin: ['Dolor en la piel'], symptoms: [], suggestions: ['Color de la orina', 'Picazón o ardor', 'Cansancio'], lesion: 'lesión' };

const FLOWS: [PorphyriaType, Flow][] = [
  ['AIP', ACUTE],
  ['ADP', ACUTE],
  ['hepatic-general', ACUTE],
  ['VP', VP],
  ['HCP', VP],
  ['EPP', EPP],
  ['XLP', EPP],
  ['CEP', CEP],
  ['HEP', CEP],
  ['PCT', CEP],
  ['cutaneous-general', { ...CEP, lesion: 'reacción de la piel' }],
];

// Every text on the screen, top to bottom.
function texts(node: ReactTestRendererJSON | ReactTestRendererJSON[] | null, out: string[] = []): string[] {
  if (!node) return out;
  if (Array.isArray(node)) {
    node.forEach((n) => texts(n, out));
    return out;
  }
  for (const child of node.children ?? []) {
    if (typeof child === 'string') out.push(child);
    else texts(child, out);
  }
  return out;
}

async function renderLog(type: PorphyriaType, days: ReturnType<typeof emptyDay>[] = []) {
  const s = createMemoryServices({ type, clock: { now: () => NOW } });
  s.localDb.seed(`patients/${UID}`, { ...syntheticProfile(type), sex: 'female', otherConditions: ['Diabetes'] });
  for (const day of days) void createDayStore(s.localDb, s.keyValue, UID, 'other-phone', () => 1).save(day);
  await render(
    <ServicesProvider services={s}>
      <LogScreen />
    </ServicesProvider>,
  );
  return s;
}

const pressText = (text: string | RegExp) => fireEvent.press(screen.getByText(text));

describe.each(FLOWS)('the log of %s', (type, flow) => {
  it('has the blocks in the prototype order', async () => {
    await renderLog(type);
    const order = ['Registro', 'viernes · 4 dic', 'Hoy', 'Emergencia', 'Periodo', '¿Cómo te sientes?', ...(flow.light === 'none' ? [] : ['Luz de hoy']), type.endsWith('-general') ? 'Porfiria (en estudio)' : 'Mi porfiria', 'Diabetes', 'Añadir una enfermedad', 'Sin registrar'];
    const all = texts(screen.toJSON() as ReactTestRendererJSON);
    const at = order.map((t) => all.indexOf(t));
    expect(at.every((i) => i >= 0)).toBe(true);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
    if (flow.light === 'none') expect(screen.queryByText('Luz de hoy')).toBeNull();
    if (flow.light !== 'none') expect(screen.getByText('¿Te protegiste?')).toBeTruthy();
    if (flow.light === 'glass') expect(screen.getByText('¿Dónde fue la luz?')).toBeTruthy();
    else expect(screen.queryByText('¿Dónde fue la luz?')).toBeNull();
  });

  it('has its fields, its skin section and its suggestions', async () => {
    await renderLog(type);
    await fireEvent.press(screen.getAllByText('Sí, algunos')[0]);
    const hasSkin = flow.skin.length > 0 || flow.lesion !== null;
    if (hasSkin) expect(screen.getByText('Piel')).toBeTruthy();
    else expect(screen.queryByText('Piel')).toBeNull();
    for (const f of [...flow.skin, ...flow.symptoms]) expect(screen.getByText(f)).toBeTruthy();
    expect(screen.getByText(hasSkin ? 'Otros síntomas' : 'Síntomas')).toBeTruthy();
    if (flow.lesion) expect(screen.getByText(`Anotar una ${flow.lesion} nueva`)).toBeTruthy();
    else expect(screen.queryByText(/^Anotar una/)).toBeNull();

    await fireEvent.press(screen.getAllByText('Añadir un síntoma')[0]);
    if (flow.suggestions.length === 0) expect(screen.queryByText('Sugeridos')).toBeNull();
    for (const s of flow.suggestions) expect(screen.getByLabelText(`Añadir ${s}`)).toBeTruthy();
  });

  const noun = flow.lesion;
  if (noun) {
    it('logs, follows and closes a lesion with its words', async () => {
      await renderLog(type);
      await fireEvent.press(screen.getAllByText('Sí, algunos')[0]);
      await pressText(`Anotar una ${flow.lesion} nueva`);
      if (flow.lesion !== 'lesión') expect(screen.queryByText('Ampollas nuevas')).toBeNull();
      else expect(screen.getByText('Ampollas nuevas')).toBeTruthy();
      expect(screen.queryByText(/ampolla/i) === null).toBe(flow.lesion !== 'lesión');
      await pressText('Cara');
      await pressText('Enrojecimiento');
      await pressText("Guardar");
      await fireEvent.press(screen.getByLabelText(/^Cara, día 1/));
      await pressText(`Cerrar esta ${flow.lesion}`);
      await pressText('Menos de 1 h');
      expect(screen.getByText(`${noun.charAt(0).toUpperCase() + noun.slice(1)} cerrada · menos de 1 hora`)).toBeTruthy();
      expect(screen.queryByLabelText(/^Cara, día 1/)).toBeNull();
    });
  }

  it('colours a day by how many symptoms, the same in every profile; the light and the mood do not count (RF-19)', async () => {
    let day = withValue(withValue(emptyDay('2026-12-03'), 'abdominal-pain', 7), 'fatigue', true);
    day = withValue(withValue(day, 'light-minutes', 30, false), 'anxiety', 6, false);
    await renderLog(type, [day]);
    expect(screen.getByLabelText('3 de diciembre, 2 síntomas')).toBeTruthy();
  });

  it('saves the day with the thank-you sheet, and another condition does not colour it', async () => {
    await renderLog(type);
    await fireEvent.press(screen.getByLabelText('Diabetes: Sin síntomas'));
    await fireEvent.press(screen.getByRole('button', { name: 'Guardar hoy' }));
    expect(screen.getByLabelText('4 de diciembre, solo otras enfermedades')).toBeTruthy();
    expect(screen.getByText('Guardado por hoy')).toBeTruthy();
    await pressText('Listo');
    await act(async () => {});
    expect(screen.getByRole('button', { name: 'Guardado · toca para actualizar' })).toBeTruthy();
  });
});
