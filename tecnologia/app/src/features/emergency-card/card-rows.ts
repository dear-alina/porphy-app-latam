import type { HeminGuide } from '@/shared/domain/content';
import { addDays, dayMonthLabel, parseLocalDate } from '@/shared/domain/date-label';
import { shownPhone } from '@/shared/domain/phone';
import { namedSymptoms, type SymptomField } from '@/shared/domain/day-symptoms';
import type { BloodType, PatientProfile } from '@/shared/domain/profile';

// The emergency card as a pure projection (decision 5): the same rows paint the screen, the preview, the PDF and
// the mail, so they never differ (RF-46). A row without a value says «Aún no añadido».
export const MISSING = 'Aún no añadido';

export type CardRow = { readonly key: string; readonly label: string; readonly value: string | null };
export type CardGroup = { readonly title: string | null; readonly rows: readonly CardRow[] };

export type Card = {
  readonly headline: string; // «Ana Pérez Ríos · nació el 14/03/1996»
  readonly title: string; // «Porfiria variegata (VP)»
  readonly diagnosisLine: string | null; // «Diagnóstico en 2005»
  readonly drugNotice: boolean; // the amber notice of the Porphyria Drug List, for the acute types and family
  readonly guide: HeminGuide | null; // only for the acute types with a confirmed diagnosis
  readonly allergies: CardRow;
  readonly bloodType: CardRow;
  // Every row, in the order of the spec: the data, «Historial médico», «De su registro», the specialist and contacts.
  readonly groups: readonly CardGroup[];
  readonly complete: boolean; // false: the blood type or the allergies are not answered («Completar mi tarjeta»)
};

// A day of the log, as far as the card reads it: never the mood, the notes nor the period.
export type CardDay = {
  readonly entryDate: string;
  readonly symptoms: 'none' | 'some' | null;
  readonly values: Readonly<Record<string, number | boolean | string>>;
  readonly conditions: Readonly<Record<string, 'none' | 'some'>>;
  readonly hospitalStay: boolean;
};

// A symptom field the card may name: the type's and the person's own ones, never a mood field.
export type CardField = SymptomField;

// The last «Sí, lo tomé» of an active treatment; null: never taken.
export type CardDose = { readonly treatment: string; readonly last: { readonly date: string; readonly time: string } | null };

export type CardInput = {
  readonly profile: PatientProfile;
  readonly typeName: string | null; // the type's name from the content; null without a diagnosis
  readonly acute: boolean; // AIP, VP, HCP, ADP or the hepatic family: the drug list applies
  readonly guide: HeminGuide | null;
  readonly today: string;
  readonly days: readonly CardDay[]; // the days with something saved
  readonly fields: readonly CardField[];
  readonly conditions: readonly { readonly id: string; readonly name: string; readonly archived: boolean }[];
  readonly doses: readonly CardDose[];
};

const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const pad = (n: number) => String(n).padStart(2, '0');

// «14/03/1996».
export function slashDate(date: string): string {
  const [y, m, d] = date.split('-').map(Number);
  return `${pad(d)}/${pad(m)}/${y}`;
}

// «2 de diciembre de 2026».
export function fullDate(date: string): string {
  return `${dayMonthLabel(date)} de ${parseLocalDate(date).getFullYear()}`;
}

// «Hoy», «Ayer» or the full date.
function relativeDate(date: string, today: string): string {
  if (date === today) return 'Hoy';
  if (date === addDays(today, -1)) return 'Ayer';
  return fullDate(date);
}

const bloodText = (b: BloodType | null | undefined): string | null => (!b ? null : b === 'unknown' ? 'No lo sé' : b);

export const fullName = (p: Pick<PatientProfile, 'givenNames' | 'familyNames'>) => `${p.givenNames} ${p.familyNames}`.trim();

// «Ayer · Dolor abdominal 7, Cansancio»: the last day with something saved, with its date and its symptoms.
export function lastLogged(input: Pick<CardInput, 'days' | 'fields' | 'conditions' | 'today'>): string | null {
  const day = input.days.reduce<CardDay | null>((last, d) => (last === null || d.entryDate > last.entryDate ? d : last), null);
  if (!day) return null;
  const said = namedSymptoms(day, input.fields, input.conditions);
  const when = relativeDate(day.entryDate, input.today);
  if (said.length) return `${when} · ${said.join(', ')}`;
  return day.symptoms === 'none' ? `${when} · Sin síntomas` : when;
}

export function lastHospitalStay(days: readonly CardDay[]): string | null {
  return days.reduce<string | null>((last, d) => (d.hospitalStay && (last === null || d.entryDate > last) ? d.entryDate : last), null);
}

// «Hoy, 08:00», «Ayer, 21:30» or «2 de diciembre de 2026, 08:00».
const doseText = (dose: CardDose['last'], today: string) => (dose ? `${relativeDate(dose.date, today)}, ${dose.time}` : null);

export function buildCard(input: CardInput): Card {
  const { profile, today } = input;
  const p = profile.porphyria;
  const emergency = profile.emergency;
  const title = p.diagnosed ? `${input.typeName ?? p.type} (${p.type})` : p.family === 'cutaneous' ? 'Porfiria cutánea' : 'Porfiria aguda (hepática)';
  const diagnosis = p.diagnosed ? (p.year !== null ? `Diagnóstico en ${p.year}` : null) : 'Sin diagnóstico confirmado';

  const allergies: CardRow = {
    key: 'allergies',
    label: 'Alergias',
    value: !emergency || emergency.hasAllergies === null ? null : emergency.hasAllergies && emergency.allergies.length ? emergency.allergies.join(', ') : 'Ninguna',
  };
  const bloodType: CardRow = { key: 'blood', label: 'Grupo sanguíneo', value: bloodText(emergency?.bloodType) };

  const conditions = input.conditions.filter((c) => !c.archived).map((c) => c.name);
  const surgeries = (profile.surgeries ?? []).map((s) => (s.year === null ? s.name : s.month ? `${s.name} (${MONTHS[s.month - 1]} de ${s.year})` : `${s.name} (${s.year})`));
  const stay = lastHospitalStay(input.days);
  const specialist = profile.specialist;
  const contacts = emergency?.contacts ?? [];

  const groups: CardGroup[] = [
    {
      title: null,
      rows: [
        { key: 'name', label: 'Nombre', value: fullName(profile) },
        { key: 'birth', label: 'Fecha de nacimiento', value: slashDate(profile.birthDate) },
        { key: 'type', label: 'Tipo de porfiria', value: title },
        { key: 'diagnosis', label: 'Diagnóstico', value: p.diagnosed ? (p.year !== null ? String(p.year) : null) : 'Sin diagnóstico confirmado' },
        bloodType,
        allergies,
      ],
    },
    {
      title: 'Historial médico',
      rows: [
        { key: 'conditions', label: 'Otras enfermedades', value: conditions.length ? conditions.join(', ') : null },
        { key: 'surgeries', label: 'Cirugías', value: surgeries.length ? surgeries.join(', ') : null },
        { key: 'hospital', label: 'Última hospitalización', value: stay ? fullDate(stay) : null },
      ],
    },
    {
      title: 'De su registro',
      rows: [
        { key: 'last-logged', label: 'Lo último registrado', value: lastLogged(input) },
        ...input.doses.map((d, i) => ({ key: `dose-${i}`, label: `Última toma · ${d.treatment}`, value: doseText(d.last, today) })),
      ],
    },
    {
      title: null,
      rows: [
        {
          key: 'specialist',
          label: 'Especialista',
          value: specialist?.name ? [specialist.name, specialist.specialty, specialist.phone ? shownPhone(specialist.phone, profile.country) : null].filter(Boolean).join(' · ') : null,
        },
        {
          key: 'contacts',
          label: 'Contactos',
          value: contacts.length ? contacts.map((c) => `${fullName(c)} · ${shownPhone(c.phone, profile.country)}`).join('\n') : null,
        },
      ],
    },
  ];

  return {
    headline: `${fullName(profile)} · nació el ${slashDate(profile.birthDate)}`,
    title,
    diagnosisLine: diagnosis,
    drugNotice: input.acute,
    guide: input.guide,
    allergies,
    bloodType,
    groups,
    complete: allergies.value !== null && bloodType.value !== null,
  };
}

// Every row of the card in one list, as the preview, the PDF and the mail show them.
export const allRows = (card: Card): readonly CardRow[] => card.groups.flatMap((g) => g.rows);

// The first time the card opens without the blood type nor the allergies, it asks for them (unless skipped).
export const needsSetup = (card: Card, skipped: boolean): boolean => !skipped && card.allergies.value === null && card.bloodType.value === null;
