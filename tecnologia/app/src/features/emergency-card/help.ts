import type { EmergencyNumber } from '@/shared/domain/country';
import type { EmergencyContact } from '@/shared/domain/profile';

// The emergency button (RF-27, decision 4): the app opens the dialer and the messages app with everything ready,
// and nothing leaves without the person's confirmation. The numbers come from the country profile.
export const HELP_MESSAGE = 'Necesito ayuda. Te escribo desde PorphyApp.';

export type HelpAction =
  | { readonly kind: 'call-and-tell' } // the medical number and a message for every contact
  | { readonly kind: 'call'; readonly number: EmergencyNumber } // one number, no message
  | { readonly kind: 'tell'; readonly contact: number }; // a message for one contact

const first = (c: EmergencyContact) => c.givenNames.trim().split(/\s+/)[0];
const full = (c: EmergencyContact) => `${c.givenNames} ${c.familyNames}`.trim();
const list = (names: readonly string[]) => (names.length <= 1 ? (names[0] ?? '') : `${names.slice(0, -1).join(', ')} y ${names[names.length - 1]}`);

// «Rosa», «Rosa y Luis» or «tus 3 contactos».
export function whoIsTold(contacts: readonly EmergencyContact[]): string | null {
  if (contacts.length === 0) return null;
  if (contacts.length <= 2) return list(contacts.map(first));
  return `tus ${contacts.length} contactos`;
}

// «Llamar al 106 y avisar a Rosa»; without contacts, «Llamar al 106».
export function helpButtonLabel(medical: EmergencyNumber, contacts: readonly EmergencyContact[]): string {
  const who = whoIsTold(contacts);
  return who ? `Llamar al ${medical.number} y avisar a ${who}` : `Llamar al ${medical.number}`;
}

export type HelpLink = { readonly label: string; readonly action: HelpAction | 'others' };

// The links under the button: only the call, one per contact, and the country's other numbers.
export function helpLinks(medical: EmergencyNumber, others: readonly EmergencyNumber[], contacts: readonly EmergencyContact[]): HelpLink[] {
  return [
    // Without contacts the button already only calls.
    ...(contacts.length ? [{ label: `Solo llamar al ${medical.number}`, action: { kind: 'call', number: medical } } as const] : []),
    ...contacts.map((c, i) => ({ label: `Solo escribir a ${first(c)}`, action: { kind: 'tell', contact: i } }) as const),
    ...(others.length ? [{ label: 'Otros números', action: 'others' } as const] : []),
  ];
}

export type Confirmation = {
  readonly number: string | null; // the number, big
  readonly numberLabel: string | null; // «Emergencias médicas»
  readonly recipients: string | null; // «Mensaje para Rosa Salas»
  readonly text: string;
  readonly confirm: string; // the button that does it
};

export function confirmationOf(action: HelpAction, medical: EmergencyNumber, contacts: readonly EmergencyContact[]): Confirmation {
  if (action.kind === 'tell') {
    const c = contacts[action.contact];
    return { number: null, numberLabel: null, recipients: `Mensaje para ${full(c)}`, text: `Esto abre un mensaje para ${first(c)}. No sale nada hasta que lo envíes.`, confirm: 'Escribir' };
  }
  if (action.kind === 'call' || contacts.length === 0) {
    const n = action.kind === 'call' ? action.number : medical;
    return { number: n.number, numberLabel: n.label, recipients: null, text: `Esto abre la llamada al ${n.number}.`, confirm: 'Llamar' };
  }
  return {
    number: medical.number,
    numberLabel: medical.label,
    recipients: `Mensaje para ${list(contacts.map(full))}`,
    text: `Esto abre la llamada al ${medical.number} y un mensaje para ${whoIsTold(contacts)}. No sale nada hasta que lo confirmes.`,
    confirm: 'Llamar y avisar',
  };
}

// The number as the phone dials it: the stored «+51 987654321» without spaces.
export const dialable = (phone: string) => phone.replace(/[^\d+]/g, '');

// What the confirmed action opens: first the message, then the call, so the call stays in front (decision 4).
export function stepsOf(action: HelpAction, medical: EmergencyNumber, contacts: readonly EmergencyContact[]): { message: readonly string[] | null; call: string | null } {
  if (action.kind === 'tell') return { message: [dialable(contacts[action.contact].phone)], call: null };
  if (action.kind === 'call') return { message: null, call: action.number.number };
  return { message: contacts.length ? contacts.map((c) => dialable(c.phone)) : null, call: medical.number };
}
