import { act, fireEvent, render, screen, within } from '@testing-library/react-native';
import { ServicesProvider } from '@/platform/services';
import { createMemoryServices, syntheticProfile, type MemoryServices } from '@/platform/services.memory';
import type { PorphyriaType, Sex } from '@/shared/domain/profile';
import { emptyDay, withErOrHospital, withSymptoms, withValue } from './daily-entry';
import { createDayStore } from './day-store';
import { LogScreen } from './log-screen';

const mockPush = jest.fn();
jest.mock('expo-router', () => ({ ...jest.requireActual('expo-router'), useRouter: () => ({ push: mockPush }) }));

const NOW = new Date(2026, 11, 4, 10).getTime(); // viernes 4 de diciembre de 2026
const UID = 'synthetic-patient-01';

async function renderLog(opts: { type?: PorphyriaType; sex?: Sex; syncEnabled?: boolean; services?: MemoryServices } = {}) {
  const type = opts.type ?? 'AIP';
  const services = opts.services ?? createMemoryServices({ type, syncEnabled: opts.syncEnabled, clock: { now: () => NOW } });
  if (opts.sex) services.localDb.seed(`patients/${UID}`, { ...syntheticProfile(type), sex: opts.sex });
  await render(
    <ServicesProvider services={services}>
      <LogScreen />
    </ServicesProvider>,
  );
  return services;
}

// Saved on the phone; the server's answer never arrives offline, so it is not awaited.
const seedDay = (services: MemoryServices, day: ReturnType<typeof emptyDay>) => {
  void createDayStore(services.localDb, services.keyValue, UID, 'other-phone', () => 1).save(day);
};

const press = (label: string | RegExp) => fireEvent.press(screen.getByLabelText(label));
const pressText = (text: string | RegExp) => fireEvent.press(screen.getByText(text));
const answerSome = () => pressText('Sí, algunos');
// The save bar's button: «Guardar hoy», «Guardar 2 dic», «Actualizar 2 dic»…
const pressSave = () => fireEvent.press(screen.getByRole('button', { name: /^(Guardar|Actualizar) / }));

describe('LogScreen', () => {
  describe('blocks', () => {
    it('AIP sees the strip, «Hoy», the marks, the mood and the symptoms, and no light', async () => {
      await renderLog();
      expect(screen.getByLabelText('Semana anterior')).toBeTruthy();
      expect(screen.getByText('Hoy')).toBeTruthy();
      expect(screen.getByText('viernes · 4 dic')).toBeTruthy();
      expect(screen.getByLabelText('Emergencia u hospital')).toBeTruthy();
      expect(screen.getByText('¿Cómo te sientes?')).toBeTruthy();
      expect(screen.getByText('¿Tuviste síntomas hoy?')).toBeTruthy();
      expect(screen.getByText('Sin registrar')).toBeTruthy();
      expect(screen.queryByText('Luz de hoy')).toBeNull();
    });

    it('EPP sees «Luz de hoy»', async () => {
      await renderLog({ type: 'EPP' });
      expect(screen.getByText('Luz de hoy')).toBeTruthy();
    });

    it('«Periodo» shows for female and never for male', async () => {
      await renderLog({ sex: 'female' });
      expect(screen.getByLabelText('Periodo')).toBeTruthy();
    });

    it('male does not see «Periodo»', async () => {
      await renderLog({ sex: 'male' });
      expect(screen.queryByLabelText('Periodo')).toBeNull();
    });
  });

  describe('symptoms', () => {
    it('«Sí, algunos» shows the fields of the type and «Añadir un síntoma»', async () => {
      await renderLog();
      expect(screen.queryByText('Dolor abdominal')).toBeNull();
      await answerSome();
      expect(screen.getByText('Dolor abdominal')).toBeTruthy();
      expect(screen.getByText('Color de la orina')).toBeTruthy();
      expect(screen.getByText('Cansancio')).toBeTruthy();
      expect(screen.getByText('Añadir un síntoma')).toBeTruthy();
      expect(screen.getByText('Sin guardar')).toBeTruthy();
    });

    it('«Sin síntomas» and «Guardar» save the day without symptoms', async () => {
      await renderLog();
      await pressText('Sin síntomas');
      await pressSave();
      expect(screen.getByText('Guardado en el celular · se sube con conexión')).toBeTruthy();
      expect(screen.getByLabelText('4 de diciembre, sin síntomas')).toBeTruthy();
    });

    it('changing their mind keeps the pain', async () => {
      await renderLog();
      await answerSome();
      await press('Dolor abdominal');
      await press('Dolor abdominal 4 de 10');
      await pressText('Sin síntomas');
      expect(screen.queryByText('Dolor abdominal')).toBeNull();
      await answerSome();
      expect(screen.getByLabelText('Dolor abdominal, 4 de 10')).toBeTruthy();
    });

    it('tapping the chosen value again clears it', async () => {
      await renderLog();
      await answerSome();
      await press('Dolor abdominal');
      await press('Dolor abdominal 4 de 10');
      await press('Dolor abdominal, 4 de 10');
      await press('Dolor abdominal 4 de 10');
      expect(screen.getByLabelText('Dolor abdominal')).toBeTruthy();
    });

    it('the urine color is chosen by family and shade, with its name', async () => {
      await renderLog();
      await answerSome();
      await press('Color de la orina');
      await press('Ámbar oscuro');
      await press('Ámbar oscuro · medio');
      expect(screen.getByText('Ámbar oscuro · medio')).toBeTruthy();
    });

    it('EPP has the «Piel» section with the burn and the warning signs', async () => {
      await renderLog({ type: 'EPP' });
      await answerSome();
      expect(screen.getByText('Piel')).toBeTruthy();
      expect(screen.getByText('Cuánto ardor')).toBeTruthy();
      await press('Tiempo hasta el hormigueo');
      expect(screen.getByText('Menos de 5 min')).toBeTruthy();
      expect(screen.getByText('Otros síntomas')).toBeTruthy();
    });
  });

  describe('light', () => {
    it('EPP logs 30 min, protection and through glass', async () => {
      const services = await renderLog({ type: 'EPP' });
      await press('Tiempo en la luz: 30 min');
      await press('¿Te protegiste?: Sí');
      await press('¿Dónde fue la luz?');
      await pressText('Por un vidrio');
      await pressSave();
      const saved = await new Promise<Record<string, unknown>>((resolve) =>
        createDayStore(services.localDb, services.keyValue, UID, 'x', () => 1).observeDay('2026-12-04', (d) => resolve(d!.values), () => {}),
      );
      expect(saved).toEqual({ 'light-minutes': 30, 'light-protection': true, 'light-where': 'glass' });
    });

    it('«Otro» takes her own minutes', async () => {
      await renderLog({ type: 'XLP' });
      await pressText('Otro');
      await fireEvent.changeText(screen.getByLabelText('Minutos en la luz'), '3');
      await pressText('Listo');
      expect(screen.getByText('3 min')).toBeTruthy();
    });

    it('PCT does not see the glass', async () => {
      await renderLog({ type: 'PCT' });
      expect(screen.getByText('¿Te protegiste?')).toBeTruthy();
      expect(screen.queryByText('¿Dónde fue la luz?')).toBeNull();
    });
  });

  describe('mood and marks', () => {
    it('a face is chosen and the bar says «Sin guardar»', async () => {
      await renderLog();
      await press('Bien');
      expect(screen.getByLabelText('Bien').props.accessibilityState.selected).toBe(true);
      expect(screen.getByText('Sin guardar')).toBeTruthy();
    });

    it('anxiety and «Añadir un sentimiento» are always in view, and a feeling of her own stays in the mood', async () => {
      await renderLog();
      expect(screen.queryByText('Más')).toBeNull();
      expect(screen.getByText('Ansiedad')).toBeTruthy();
      await pressText('Añadir un sentimiento');
      await fireEvent.changeText(screen.getByLabelText('Nombre'), 'Irritable');
      await pressText('Añadir');
      expect(screen.getByText('Irritable')).toBeTruthy();
      await answerSome();
      expect(screen.getAllByText('Irritable')).toHaveLength(1);
    });

    it('ER, then hospital: the mark says «Hospital» and the day keeps its colour with its icon', async () => {
      await renderLog();
      await answerSome();
      await press('Dolor abdominal');
      await press('Dolor abdominal 4 de 10');
      await press('Emergencia u hospital');
      await pressText('Fui a emergencia');
      expect(screen.getByLabelText('Emergencia, marcado')).toBeTruthy();
      await press('Emergencia, marcado');
      await pressText('Me quedé en el hospital');
      expect(screen.getByLabelText('Hospital, marcado')).toBeTruthy();
      await press('Hospital, marcado');
      expect(screen.getByText('Fui a emergencia')).toBeTruthy();
      await press('Hospital, marcado'); // closes the options
      await pressSave();
      expect(screen.getByLabelText('4 de diciembre, 1 síntoma, hospital')).toBeTruthy();
    });

    it('marks the period', async () => {
      await renderLog({ sex: 'female' });
      await press('Periodo');
      expect(screen.getByLabelText('Periodo').props.accessibilityState.checked).toBe(true);
    });
  });

  describe('week and month', () => {
    it('the strip ends today, «Semana siguiente» is disabled, and a day reads its level', async () => {
      const services = createMemoryServices({ type: 'AIP', clock: { now: () => NOW } });
      seedDay(services, withErOrHospital(withValue(emptyDay('2026-12-03'), 'abdominal-pain', 7), true, false));
      await renderLog({ services });
      expect(screen.getByLabelText('28 de noviembre, sin registrar')).toBeTruthy();
      expect(screen.getByLabelText('4 de diciembre, sin registrar')).toBeTruthy();
      expect(screen.queryByLabelText(/^5 de diciembre/)).toBeNull();
      expect(screen.getByLabelText('Semana siguiente').props.accessibilityState.disabled).toBe(true);
      expect(screen.getByLabelText('3 de diciembre, 1 síntoma, emergencia')).toBeTruthy();
    });

    it('tapping the 2nd changes the title and shows that day', async () => {
      const services = createMemoryServices({ type: 'AIP', clock: { now: () => NOW } });
      seedDay(services, withValue(emptyDay('2026-12-02'), 'abdominal-pain', 8));
      await renderLog({ services });
      await press(/^2 de diciembre/);
      expect(screen.getByText('miércoles')).toBeTruthy();
      expect(screen.getByText('2 dic')).toBeTruthy();
      expect(screen.getByText('¿Tuviste síntomas ese día?')).toBeTruthy();
      expect(screen.getByLabelText('Dolor abdominal, 8 de 10')).toBeTruthy();
      expect(screen.getByText('Volver a hoy')).toBeTruthy();
    });

    it('yesterday is «Ayer», with its date and «Volver a hoy»', async () => {
      await renderLog();
      await press(/^3 de diciembre/);
      expect(screen.getByText('Ayer')).toBeTruthy();
      expect(screen.getByText('jueves · 3 dic')).toBeTruthy();
      expect(screen.getByText('Volver a hoy')).toBeTruthy();
    });

    it('opens the 12th of November from the month', async () => {
      await renderLog();
      await press('Ver el mes');
      expect(screen.getByText('Diciembre de 2026')).toBeTruthy();
      expect(screen.getByLabelText('Mes siguiente').props.accessibilityState.disabled).toBe(true);
      expect(screen.getByLabelText('5 de diciembre').props.accessibilityState.disabled).toBe(true);
      await press('Mes anterior');
      expect(screen.getByText('Noviembre de 2026')).toBeTruthy();
      await press('12 de noviembre, sin registrar');
      expect(screen.getByText('12 nov')).toBeTruthy();
      expect(screen.queryByText('Noviembre de 2026')).toBeNull();
      expect(screen.getByLabelText('8 de noviembre, sin registrar')).toBeTruthy(); // the strip moved to that week
    });

    it('the month stops 11 months back, and shows the legend', async () => {
      await renderLog();
      await press('Ver el mes');
      for (let i = 0; i < 11; i += 1) await press('Mes anterior');
      expect(screen.getByText('Enero de 2026')).toBeTruthy();
      expect(screen.getByLabelText('Mes anterior').props.accessibilityState.disabled).toBe(true);
      expect(screen.getByText('El color indica cuántos síntomas registraste')).toBeTruthy();
      for (const t of ['Pocos', 'Algunos', 'Muchos', 'Otros síntomas', 'Sin síntomas', 'Emergencia', 'Hospital']) expect(screen.getAllByText(t).length).toBeGreaterThan(0);
      await pressText('Cerrar');
      expect(screen.queryByText('Enero de 2026')).toBeNull();
    });
  });

  describe('past days', () => {
    it('logs a forgotten day and it reads «1 síntoma»', async () => {
      await renderLog();
      await press(/^1 de diciembre/);
      await answerSome();
      await press('Dolor abdominal');
      await press('Dolor abdominal 5 de 10');
      await pressSave();
      expect(screen.getByLabelText('1 de diciembre, 1 síntoma')).toBeTruthy();
    });

    it('corrects a day and there is still one day', async () => {
      const services = createMemoryServices({ type: 'AIP', clock: { now: () => NOW } });
      seedDay(services, withValue(emptyDay('2026-12-02'), 'abdominal-pain', 8));
      await renderLog({ services });
      await press(/^2 de diciembre/);
      await press('Dolor abdominal, 8 de 10');
      await press('Dolor abdominal 3 de 10');
      await pressSave();
      expect(screen.getByLabelText('2 de diciembre, 1 síntoma')).toBeTruthy();
      let count = 0;
      createDayStore(services.localDb, services.keyValue, UID, 'x', () => 1).observeAll((d) => (count = d.length), () => {});
      expect(count).toBe(1);
    });

    it('changing day without saving keeps the draft, and «Volver a hoy» goes back', async () => {
      await renderLog();
      await answerSome();
      await press('Dolor abdominal');
      await press('Dolor abdominal 4 de 10');
      await press(/^2 de diciembre/);
      expect(screen.getByText('Sin registrar')).toBeTruthy();
      await pressText('Volver a hoy');
      expect(screen.getByText('Hoy')).toBeTruthy();
      expect(screen.getByLabelText('Dolor abdominal, 4 de 10')).toBeTruthy();
      expect(screen.getByText('Sin guardar')).toBeTruthy();
    });

    it('a high pain is saved with no advice, only the save state (RNF-07)', async () => {
      await renderLog();
      await answerSome();
      await press('Dolor abdominal');
      await press('Dolor abdominal 9 de 10');
      await pressSave();
      expect(screen.queryByText(/médico|urgencia inmediata|consulta|recomend/i)).toBeNull();
    });
  });

  describe('own fields', () => {
    it('VP adds «Dolor en el pecho»: it shows as hers with the notice', async () => {
      await renderLog({ type: 'VP' });
      await answerSome();
      await pressText('Añadir un síntoma');
      expect(screen.getByText('Sugeridos')).toBeTruthy();
      expect(screen.getByRole('button', { name: 'Añadir' }).props.accessibilityState.disabled).toBe(true);
      await fireEvent.changeText(screen.getByLabelText('Nombre'), 'Dolor en el pecho');
      await pressText('Del 0 al 10');
      await pressText('Añadir');
      expect(screen.getByLabelText('Dolor en el pecho, tuyo')).toBeTruthy();
      expect(screen.getByText('Mío')).toBeTruthy();
      expect(screen.getByText('Dolor en el pecho añadido. Va a estar aquí mañana.')).toBeTruthy();
    });

    it('a suggestion is added at once and leaves «Sugeridos»', async () => {
      await renderLog({ type: 'VP' });
      await answerSome();
      await pressText('Añadir un síntoma');
      await press('Añadir Dolor de cabeza');
      expect(screen.getByLabelText('Dolor de cabeza, tuyo')).toBeTruthy();
      // Its name sits in the middle of the row, like the others (decision 21).
      expect(screen.getByLabelText('Dolor de cabeza, tuyo').props.style).toMatchObject({ flex: 1, minHeight: 48, justifyContent: 'center' });
      await pressText('Añadir un síntoma');
      expect(screen.queryByLabelText('Añadir Dolor de cabeza')).toBeNull();
      expect(screen.getByLabelText('Añadir Dolor de espalda, brazos o piernas')).toBeTruthy();
    });

    it('AIP has no suggestions', async () => {
      await renderLog();
      await answerSome();
      await pressText('Añadir un síntoma');
      expect(screen.queryByText('Sugeridos')).toBeNull();
    });

    it('a field for one day only shows that day', async () => {
      await renderLog();
      await press(/^3 de diciembre/);
      await answerSome();
      await pressText('Añadir un síntoma');
      await fireEvent.changeText(screen.getByLabelText('Nombre'), 'Mareo');
      await pressText('Que salga todos los días');
      await pressText('Añadir');
      expect(screen.getByText('Mareo añadido solo para ese día.')).toBeTruthy();
      expect(screen.getByLabelText('Mareo, tuyo')).toBeTruthy();
      expect(screen.getByText('Solo ese día')).toBeTruthy();
      await pressText('Volver a hoy');
      await answerSome();
      expect(screen.queryByLabelText('Mareo, tuyo')).toBeNull();
    });

    it('its sheet shows the history, renames it and keeps the days', async () => {
      const services = createMemoryServices({ type: 'AIP', clock: { now: () => NOW } });
      services.localDb.seed(`patients/${UID}/fields/own-1`, { code: 'own-1', label: 'Dolor en el pecho', kind: 'scale', block: 'symptoms', onlyDay: null, archived: false, createdAt: 1 });
      seedDay(services, withValue(emptyDay('2026-12-01'), 'own-1', 6));
      seedDay(services, withValue(emptyDay('2026-12-03'), 'own-1', 2));
      await renderLog({ services });
      await answerSome();
      await press('Dolor en el pecho, tuyo');
      expect(screen.getByText('Se anota del 0 al 10. Para anotarlo de otra forma, añade uno nuevo.')).toBeTruthy();
      const rows = screen.getAllByText(/de diciembre · /).map((n) => n.props.children);
      expect(rows).toEqual(['3 de diciembre · 2 de 10', '1 de diciembre · 6 de 10']);

      await pressText('Cambiar nombre');
      await fireEvent.changeText(screen.getByLabelText('Nombre del síntoma'), 'Dolor en el costado');
      await fireEvent.press(screen.getAllByText('Guardar').at(-1)!); // the sheet's, not the save bar's
      expect(screen.getAllByText('Dolor en el costado').length).toBeGreaterThan(0);
      expect(screen.getByText('Nombre cambiado. Lo anotado se queda.')).toBeTruthy();
      expect(screen.getAllByText(/de diciembre · /)).toHaveLength(2);
    });

    it('its sheet takes the day value and a note, saved with the day', async () => {
      const services = createMemoryServices({ type: 'AIP', clock: { now: () => NOW } });
      services.localDb.seed(`patients/${UID}/fields/own-1`, { code: 'own-1', label: 'Dolor en el pecho', kind: 'scale', block: 'symptoms', onlyDay: null, archived: false, createdAt: 1 });
      await renderLog({ services });
      await answerSome();
      await press('Dolor en el pecho');
      await pressText('Nota, quitar o borrar');
      expect(screen.getAllByText('Hoy')).toHaveLength(2); // the screen's title and the sheet's day
      await fireEvent.press(screen.getAllByLabelText('Dolor en el pecho 6 de 10').at(-1)!); // the sheet's control, over the open row
      await fireEvent.changeText(screen.getByLabelText('Nota de hoy, opcional'), 'Empezó después del almuerzo');
      await pressText('Cerrar');
      await pressSave();
      const saved = await new Promise<{ values: Record<string, unknown>; notes: Record<string, string> }>((resolve) =>
        createDayStore(services.localDb, services.keyValue, UID, 'x', () => 1).observeDay('2026-12-04', (d) => resolve(d!), () => {}),
      );
      expect(saved.values['own-1']).toBe(6);
      expect(saved.notes).toEqual({ 'own-1': 'Empezó después del almuerzo' });
    });

    it('a field with nothing logged says so', async () => {
      const services = createMemoryServices({ type: 'AIP', clock: { now: () => NOW } });
      services.localDb.seed(`patients/${UID}/fields/own-1`, { code: 'own-1', label: 'Mareo', kind: 'yes-no', block: 'symptoms', onlyDay: null, archived: false, createdAt: 1 });
      await renderLog({ services });
      await answerSome();
      await press('Mareo, tuyo');
      expect(screen.getByText('Todavía no lo anotaste.')).toBeTruthy();
      expect(screen.getByText('Se anota con sí o no. Para anotarlo de otra forma, añade uno nuevo.')).toBeTruthy();
    });

    it('«Quitar del registro diario» hides it today and keeps the 3rd', async () => {
      const services = createMemoryServices({ type: 'AIP', clock: { now: () => NOW } });
      services.localDb.seed(`patients/${UID}/fields/own-1`, { code: 'own-1', label: 'Dolor en el pecho', kind: 'scale', block: 'symptoms', onlyDay: null, archived: false, createdAt: 1 });
      seedDay(services, withValue(emptyDay('2026-12-03'), 'own-1', 2));
      await renderLog({ services });
      await answerSome();
      await press('Dolor en el pecho, tuyo');
      expect(screen.getByText('Lo que anotaste se queda en el historial.')).toBeTruthy();
      await pressText('Quitar del registro diario');
      expect(screen.queryByLabelText('Dolor en el pecho, tuyo')).toBeNull();
      expect(screen.getByLabelText('3 de diciembre, 1 síntoma')).toBeTruthy(); // her symptom still counts on the 3rd
    });

    it('«Dejarlo» keeps it; «Borrar» takes it out of every day', async () => {
      const services = createMemoryServices({ type: 'AIP', clock: { now: () => NOW } });
      services.localDb.seed(`patients/${UID}/fields/own-1`, { code: 'own-1', label: 'Dolor en el pecho', kind: 'scale', block: 'symptoms', onlyDay: null, archived: false, createdAt: 1 });
      for (const d of ['2026-12-01', '2026-12-02', '2026-12-03']) seedDay(services, withValue(emptyDay(d), 'own-1', 5));
      await renderLog({ services });
      await answerSome();
      await press('Dolor en el pecho, tuyo');
      await pressText('Borrar con todo su historial');
      expect(screen.getByText('Se borra Dolor en el pecho y todo lo que anotaste. No se puede deshacer.')).toBeTruthy();
      await pressText('Dejarlo');
      expect(screen.getAllByText(/de diciembre · /)).toHaveLength(3);

      await pressText('Borrar con todo su historial');
      await act(async () => {
        fireEvent.press(within(screen.getByText(/^Se borra/).parent!.parent!).getByText('Borrar'));
      });
      expect(screen.queryByLabelText('Dolor en el pecho, tuyo')).toBeNull();
      let left = -1;
      createDayStore(services.localDb, services.keyValue, UID, 'x', () => 1).observeAll((days) => (left = days.filter((d) => 'own-1' in d.values).length), () => {});
      expect(left).toBe(0);
    });
  });

  describe('save bar and thank-you', () => {
    it('the button waits for an answer, says the day, and fills its ring', async () => {
      await renderLog();
      const button = () => screen.getByRole('button', { name: /^Guardar hoy$/ });
      expect(button().props.accessibilityState.disabled).toBe(true);
      await press('Bien');
      expect(button().props.accessibilityState.disabled).toBe(false);
      expect(button().props.accessibilityValue.now).toBe(50);
      await press(/^2 de diciembre/);
      expect(screen.getByRole('button', { name: 'Guardar 2 dic' })).toBeTruthy();
    });

    it('the first save thanks her with the days logged and the next badge; saving again only says so', async () => {
      const services = createMemoryServices({ type: 'AIP', clock: { now: () => NOW } });
      for (let d = 1; d <= 11; d += 1) seedDay(services, withSymptoms(emptyDay(`2026-11-${String(d).padStart(2, '0')}`), 'none'));
      await renderLog({ services });
      await pressText('Sin síntomas');
      await pressSave();
      expect(screen.getByLabelText('12 días registrados')).toBeTruthy();
      expect(screen.getByText('Guardado por hoy')).toBeTruthy();
      expect(screen.getByText('Próxima insignia a los 15 días')).toBeTruthy();
      await pressText('Listo');
      expect(screen.getByRole('button', { name: 'Guardado · toca para actualizar' })).toBeTruthy();
      await press('Normal');
      expect(screen.getByRole('button', { name: 'Actualizar hoy' })).toBeTruthy();
      await pressSave();
      expect(screen.getByText('Actualizado')).toBeTruthy();
    });

    it('the 15th day brings its badge', async () => {
      const services = createMemoryServices({ type: 'AIP', clock: { now: () => NOW } });
      for (let d = 1; d <= 14; d += 1) seedDay(services, withSymptoms(emptyDay(`2026-11-${String(d).padStart(2, '0')}`), 'none'));
      await renderLog({ services });
      await pressText('Sin síntomas');
      await pressSave();
      expect(screen.getByText('15 días registrados')).toBeTruthy();
      expect(screen.getByText('Llegó tu insignia de 15 días.')).toBeTruthy();
    });

    it('with ER it says «Guardado. Cuídate hoy.» and its row opens the ER card', async () => {
      await renderLog();
      await press('Emergencia u hospital');
      await pressText('Fui a emergencia');
      await pressSave();
      expect(screen.getByText('Guardado. Cuídate hoy.')).toBeTruthy();
      await press('Tarjeta de urgencias, para quien te atienda');
      expect(mockPush).toHaveBeenCalledWith('/emergency-card');
      expect(screen.queryByText('Guardado. Cuídate hoy.')).toBeNull();
    });
  });

  describe('save bar (daily-log-sync)', () => {
    it('without the copy in the cloud it says the day is on the phone, and nothing about uploading', async () => {
      await renderLog({ syncEnabled: false });
      await press('Bien');
      await pressSave();
      expect(screen.getByText('Guardado en el celular')).toBeTruthy();
      expect(screen.queryByText(/se sube|Subido/)).toBeNull();
    });

    it('a rejected day offers to try again', async () => {
      const services = await renderLog();
      await press('Bien');
      await pressSave();
      services.localDb.rejectNext();
      await act(() => services.localDb.goOnline());
      expect(screen.getByText('No se pudo subir')).toBeTruthy();
      expect(screen.getByText('Intentar otra vez')).toBeTruthy();
    });

    it('a past day is saved with the same bar', async () => {
      const services = await renderLog();
      await press(/^2 de diciembre/);
      await press('Mal');
      expect(screen.getByText('Sin guardar')).toBeTruthy();
      await pressSave();
      expect(screen.getByText('Guardado en el celular · se sube con conexión')).toBeTruthy();
      await act(() => services.localDb.goOnline());
      expect(screen.getByText('Subido')).toBeTruthy();
    });
  });
});
