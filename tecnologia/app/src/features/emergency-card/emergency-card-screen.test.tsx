import { act, fireEvent, screen, within } from '@testing-library/react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { renderRouter } from 'expo-router/testing-library';
import { Text } from 'react-native';
import { RootNavigator } from '@/app/_layout';
import EmergencyCardRoute from '@/app/emergency-card';
import Index from '@/app/index';
import { ServicesProvider } from '@/platform/services';
import { createMemoryServices, syntheticProfile, type MemoryServices } from '@/platform/services.memory';
import type { EmergencyContact, EmergencyInfo, PatientProfile, PorphyriaType } from '@/shared/domain/profile';
import { HELP_MESSAGE, confirmationOf, helpButtonLabel, helpLinks } from './help';
import { cardHtml, mailSubject } from './share';
import { SETUP_SKIPPED_KEY } from './use-emergency-card';

const UID = 'synthetic-patient-01';
const clock = { now: () => new Date(2026, 11, 14, 9, 0).getTime() };
const MEDICAL = { label: 'Emergencias médicas', number: '106' };
const OTHERS = [
  { label: 'Bomberos', number: '116' },
  { label: 'Policía', number: '105' },
];
const ROSA: EmergencyContact = { givenNames: 'Rosa', familyNames: 'Salas', phone: '+51 987654321' };
const LUIS: EmergencyContact = { givenNames: 'Luis', familyNames: 'Pérez', phone: '+51 911111111' };
const EVA: EmergencyContact = { givenNames: 'Eva', familyNames: 'Ríos', phone: '+51 922222222' };
const emergency = (over: Partial<EmergencyInfo> = {}): EmergencyInfo => ({ bloodType: 'O+', hasAllergies: true, allergies: ['Penicilina'], heightCm: null, weightKg: null, contacts: [ROSA], ...over });

function routes(services: MemoryServices) {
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
    '(app)/home': label('Pantalla de inicio'),
    'emergency-card': EmergencyCardRoute,
    drugs: label('Consulta de fármacos'),
    '(app)/profile': function Profile() {
      const { edit } = useLocalSearchParams<{ edit?: string }>();
      return <Text>{`Perfil · ${edit ?? ''}`}</Text>;
    },
  };
}

function person(type: PorphyriaType, profile: Partial<PatientProfile> = {}) {
  const services = createMemoryServices({ type, clock });
  services.localDb.seed(`patients/${UID}`, { ...syntheticProfile(type), givenNames: 'Ana', familyNames: 'Pérez Ríos', birthDate: '1996-03-14', ...profile });
  return services;
}

const seedDay = (services: MemoryServices, date: string, over: object) =>
  services.localDb.seed(`patients/${UID}/days/${date}`, { entryDate: date, symptoms: 'some', values: {}, mood: null, erVisit: false, hospitalStay: false, updatedAt: 1, deviceId: 'd', ...over });

async function openCard(services: MemoryServices) {
  await renderRouter(routes(services), { initialUrl: '/' });
  await screen.findByText('Pantalla de inicio');
  await act(async () => router.push('/emergency-card'));
  await screen.findByRole('header', { name: 'Tarjeta de urgencias' });
}

describe('the emergency card', () => {
  it('shows everything without connection: the name first, the type, the highlights, the last stay and the dock', async () => {
    const services = person('PCT', { emergency: emergency() });
    seedDay(services, '2026-12-02', { hospitalStay: true });
    seedDay(services, '2026-12-13', { values: { 'skin-pain': 7 }, mood: 2, period: true, notes: { x: 'una nota' } });
    await openCard(services); // the store double starts offline
    expect(await screen.findByText('Ana Pérez Ríos · nació el 14/03/1996')).toBeTruthy();
    expect(screen.getByRole('header', { name: 'Porfiria cutánea tarda (PCT)' })).toBeTruthy();
    expect(screen.getByLabelText('Alergias: Penicilina')).toBeTruthy();
    expect(screen.getByLabelText('Grupo sanguíneo: O+')).toBeTruthy();
    expect(screen.getByLabelText('Última hospitalización: 2 de diciembre de 2026')).toBeTruthy();
    expect(screen.getByLabelText('Lo último registrado: Ayer · Dolor en la piel 7')).toBeTruthy();
    expect(screen.getByLabelText('Especialista: Aún no añadido')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Llamar al 106 y avisar a Rosa' })).toBeTruthy();
    // A cutaneous type has neither the drug notice nor the hemin guide.
    expect(screen.queryByText(/Porphyria Drug List/)).toBeNull();
    expect(screen.queryByText('Guía para urgencias')).toBeNull();
  });

  it('VP: the amber notice opens the drug lookup, and the guide opens its sheet', async () => {
    await openCard(person('VP', { emergency: emergency() }));
    await fireEvent.press(await screen.findByRole('button', { name: /^Guía para urgencias/ }));
    expect(await screen.findByText('Preparación de la hemina, para el equipo médico.')).toBeTruthy();
    expect(screen.getByText('Dosis')).toBeTruthy();
    await fireEvent.press(screen.getByText('Cerrar'));
    await fireEvent.press(screen.getByRole('button', { name: /^Consulta cualquier fármaco en la Porphyria Drug List/ }));
    expect(await screen.findByText('Consulta de fármacos')).toBeTruthy();
  });

  it('the hepatic family without a diagnosis has no guide', async () => {
    await openCard(person('hepatic-general', { emergency: emergency() }));
    expect(await screen.findByRole('header', { name: 'Porfiria aguda (hepática)' })).toBeTruthy();
    expect(screen.queryByText('Guía para urgencias')).toBeNull();
  });
});

describe('the first-time form', () => {
  it('fills the card: «O+», «No» and «Guardar» show the card and save to the profile', async () => {
    const services = person('AIP');
    await openCard(services);
    expect(await screen.findByRole('header', { name: 'Prepara tu tarjeta' })).toBeTruthy();
    await fireEvent.press(screen.getByRole('radio', { name: 'O+' }));
    await fireEvent.press(screen.getByRole('radio', { name: 'No' }));
    await fireEvent.press(screen.getByText('Guardar'));
    expect(await screen.findByLabelText('Grupo sanguíneo: O+')).toBeTruthy();
    expect(screen.getByLabelText('Alergias: Ninguna')).toBeTruthy();
    expect((services.localDb.peek(`patients/${UID}`) as PatientProfile | null)?.emergency).toMatchObject({ bloodType: 'O+', hasAllergies: false });
    expect(screen.queryByText('Completar mi tarjeta')).toBeNull();
  });

  it('«Ver mi tarjeta igual» shows the card without saving, and it is not asked again', async () => {
    const services = person('AIP');
    await openCard(services);
    await fireEvent.press(await screen.findByText('Ver mi tarjeta igual'));
    expect(await screen.findByLabelText('Grupo sanguíneo: Aún no añadido')).toBeTruthy();
    expect(screen.getByLabelText('Alergias: Aún no añadido')).toBeTruthy();
    expect(screen.getByText('Completar mi tarjeta')).toBeTruthy();
    expect((services.localDb.peek(`patients/${UID}`) as PatientProfile | null)?.emergency).toBeUndefined();
    expect(services.keyValue.get(SETUP_SKIPPED_KEY)).toBe(true);
  });

  it('once skipped, the card opens directly', async () => {
    const services = person('AIP');
    services.keyValue.set(SETUP_SKIPPED_KEY, true);
    await openCard(services);
    expect(await screen.findByText('Completar mi tarjeta')).toBeTruthy();
    expect(screen.queryByText('Prepara tu tarjeta')).toBeNull();
  });
});

describe('the emergency button', () => {
  it('names who is told with zero, one, two and three contacts', () => {
    expect(helpButtonLabel(MEDICAL, [])).toBe('Llamar al 106');
    expect(helpButtonLabel(MEDICAL, [ROSA])).toBe('Llamar al 106 y avisar a Rosa');
    expect(helpButtonLabel(MEDICAL, [ROSA, LUIS])).toBe('Llamar al 106 y avisar a Rosa y Luis');
    expect(helpButtonLabel(MEDICAL, [ROSA, LUIS, EVA])).toBe('Llamar al 106 y avisar a tus 3 contactos');
  });

  it('the links: only the call, one per contact and the other numbers; without contacts, none to write', () => {
    expect(helpLinks(MEDICAL, OTHERS, [ROSA, LUIS]).map((l) => l.label)).toEqual(['Solo llamar al 106', 'Solo escribir a Rosa', 'Solo escribir a Luis', 'Otros números']);
    expect(helpLinks(MEDICAL, OTHERS, []).map((l) => l.label)).toEqual(['Otros números']);
  });

  it('the confirmation says the number, who gets the message and that nothing leaves yet', () => {
    expect(confirmationOf({ kind: 'call-and-tell' }, MEDICAL, [ROSA])).toEqual({
      number: '106',
      numberLabel: 'Emergencias médicas',
      recipients: 'Mensaje para Rosa Salas',
      text: 'Esto abre la llamada al 106 y un mensaje para Rosa. No sale nada hasta que lo confirmes.',
      confirm: 'Llamar y avisar',
    });
    expect(confirmationOf({ kind: 'call', number: OTHERS[0] }, MEDICAL, [ROSA])).toMatchObject({ text: 'Esto abre la llamada al 116.', confirm: 'Llamar' });
  });

  it('confirming opens the message for Rosa and then the call to 106', async () => {
    const services = person('AIP', { emergency: emergency() });
    await openCard(services);
    await fireEvent.press(await screen.findByRole('button', { name: 'Llamar al 106 y avisar a Rosa' }));
    expect(screen.getByLabelText('106, Emergencias médicas')).toBeTruthy();
    expect(screen.getByText('Mensaje para Rosa Salas')).toBeTruthy();
    expect(services.phone.log).toEqual([]);
    await fireEvent.press(screen.getByText('Llamar y avisar'));
    await act(async () => {});
    expect(services.phone.log).toEqual(['message:+51987654321', 'call:106']);
    expect(services.phone.messages[0].text).toBe(HELP_MESSAGE);
  });

  it('«Cancelar» opens nothing, and the card stays in view', async () => {
    const services = person('AIP', { emergency: emergency() });
    await openCard(services);
    await fireEvent.press(await screen.findByRole('button', { name: 'Llamar al 106 y avisar a Rosa' }));
    await fireEvent.press(screen.getByText('Cancelar'));
    expect(screen.queryByText('Llamar y avisar')).toBeNull();
    expect(services.phone.log).toEqual([]);
    expect(screen.getByLabelText('Grupo sanguíneo: O+')).toBeTruthy();
  });

  it('without contacts the button only calls, and no link writes to anyone', async () => {
    const services = person('AIP', { emergency: emergency({ contacts: [] }) });
    await openCard(services);
    await fireEvent.press(await screen.findByRole('button', { name: 'Llamar al 106' }));
    expect(screen.queryByText(/^Solo escribir/)).toBeNull();
    expect(screen.getByText('Esto abre la llamada al 106.')).toBeTruthy();
    await fireEvent.press(screen.getByText('Llamar'));
    await act(async () => {});
    expect(services.phone.log).toEqual(['call:106']);
  });

  it('each link has its own confirmation: only write to Rosa, and another number', async () => {
    const services = person('AIP', { emergency: emergency() });
    await openCard(services);
    await fireEvent.press(await screen.findByText('Solo escribir a Rosa'));
    expect(screen.getByText('Esto abre un mensaje para Rosa. No sale nada hasta que lo envíes.')).toBeTruthy();
    await fireEvent.press(screen.getByText('Escribir'));
    await act(async () => {});
    expect(services.phone.log).toEqual(['message:+51987654321']);

    await fireEvent.press(screen.getByText('Otros números'));
    await fireEvent.press(screen.getByRole('button', { name: 'Bomberos · 116' }));
    expect(screen.getByText('Esto abre la llamada al 116.')).toBeTruthy();
    expect(services.phone.calls).toEqual([]);
    await fireEvent.press(screen.getByText('Llamar'));
    await act(async () => {});
    expect(services.phone.calls).toEqual(['116']);
  });
});

describe('sharing the card', () => {
  it('the PDF has the rows of the preview, and is made without connection', async () => {
    const services = person('PCT', { emergency: emergency() });
    await openCard(services);
    await fireEvent.press(await screen.findByText('Descargar PDF'));
    const preview = within(screen.getByLabelText('Vista previa de la tarjeta'));
    const labels = ['Nombre', 'Fecha de nacimiento', 'Tipo de porfiria', 'Diagnóstico', 'Grupo sanguíneo', 'Alergias', 'Otras enfermedades', 'Cirugías', 'Última hospitalización', 'Lo último registrado', 'Especialista', 'Contactos'];
    for (const label of labels) expect(preview.getByText(label)).toBeTruthy();
    expect(services.documents.pdfs).toEqual([]);
    await fireEvent.press(screen.getByText('Crear el PDF'));
    await act(async () => {});
    const [pdf] = services.documents.pdfs;
    for (const label of labels) expect(pdf.html).toContain(`<th>${label}</th>`);
    expect(pdf.html).toContain('Penicilina');
    expect(pdf.html).not.toContain('Guía para urgencias');
    expect(services.documents.shared).toEqual([{ uri: pdf.uri, mimeType: 'application/pdf', title: 'Tarjeta de urgencias' }]);
  });

  it('the mail of a person without a diagnosis names no type, and nothing is sent by the app', async () => {
    const services = person('cutaneous-general', { familyNames: 'Pérez', emergency: emergency() });
    await openCard(services);
    await fireEvent.press(await screen.findByText('Enviar por correo'));
    await fireEvent.press(screen.getByText('Abrir el correo'));
    await act(async () => {});
    const [mail] = services.documents.mails;
    expect(mail.subject).toBe('Tarjeta de urgencias · Ana Pérez');
    expect(mail.attachments).toEqual([services.documents.pdfs[0].uri]);
    expect(mail.body).toContain('Alergias: Penicilina');
  });

  it('with VP confirmed the subject names VP and the PDF carries the hemin guide', async () => {
    const services = person('VP', { emergency: emergency() });
    await openCard(services);
    await fireEvent.press(await screen.findByText('Enviar por correo'));
    await fireEvent.press(screen.getByText('Abrir el correo'));
    await act(async () => {});
    expect(services.documents.mails[0].subject).toBe('Tarjeta de urgencias · Ana Pérez Ríos · VP');
    expect(services.documents.pdfs[0].html).toContain('Guía para urgencias');
    expect(services.documents.mails[0].body).toContain('Guía para urgencias');
  });

  it('the subject and the page escape what the person typed', () => {
    const profile = { ...syntheticProfile('AIP'), givenNames: 'Ana <b>', familyNames: 'Pérez' };
    expect(mailSubject(profile)).toBe('Tarjeta de urgencias · Ana <b> Pérez · AIP');
    const html = cardHtml({ headline: 'Ana <b> Pérez', title: 'x', diagnosisLine: null, drugNotice: false, guide: null, allergies: { key: 'a', label: 'Alergias', value: null }, bloodType: { key: 'b', label: 'Grupo sanguíneo', value: null }, groups: [], complete: false });
    expect(html).toContain('Ana &lt;b&gt; Pérez');
  });

  it('without a mail app it says so and stays', async () => {
    const services = person('AIP', { emergency: emergency() });
    services.documents.setAvailable(false);
    await openCard(services);
    await fireEvent.press(await screen.findByText('Enviar por correo'));
    await fireEvent.press(screen.getByText('Abrir el correo'));
    expect(await screen.findByLabelText('No hay una app de correo en este celular.')).toBeTruthy();
    expect(services.documents.mails).toEqual([]);
  });
});

describe('what is filled in Perfil (decision 21)', () => {
  it('empty, «Añadir en Perfil ›» opens «Tu porfiria» editing; with data, «Cambiar en Perfil ›»', async () => {
    const services = person('PCT', { emergency: emergency(), surgeries: [{ name: 'Colecistectomía', month: null, year: 2010 }] });
    await openCard(services);
    expect(screen.getByRole('link', { name: 'Cambiar en Perfil: Historial médico' })).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'Añadir en Perfil: Cirugías' })).toBeNull();
    await act(async () => fireEvent.press(screen.getByRole('link', { name: 'Añadir en Perfil: Especialista' })));
    expect(await screen.findByText('Perfil · health')).toBeTruthy();
  });
});
