import { ageOn } from '@/shared/domain/age';
import type { EmergencyInfo, PatientProfile, Porphyria } from '@/shared/domain/profile';
import { bloodLabel } from './profile-rules';

// The one-line summaries of «Mi perfil» (decision 18 of v1-resto-de-pantallas). They never show the names of
// allergies, contacts or the specialist: only how many. What is missing says «Sin añadir».

const MISSING = 'Sin añadir';
const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

const SEXES: Record<string, string> = { female: 'Femenino', male: 'Masculino' };

// «30 años · Femenino · Lima, Lima»: the age, the sex if chosen, and the two first levels of the place.
export function identityLine(profile: PatientProfile, today: string, places: readonly string[]): string {
  const parts = [`${ageOn(profile.birthDate, today)} años`];
  if (SEXES[profile.sex]) parts.push(SEXES[profile.sex]);
  if (places.length) parts.push(places.slice(0, 2).join(', '));
  // The dot stays with what follows it: a line never ends in a loose «·».
  return parts.join(' ·\u00A0');
}

// «AP» for Ana Pérez: the first letter of the first name and of the first surname.
export function initials(profile: Pick<PatientProfile, 'givenNames' | 'familyNames'>): string {
  const first = (s: string) => s.trim().charAt(0).toUpperCase();
  return `${first(profile.givenNames)}${first(profile.familyNames)}` || '?';
}

const TESTS: Record<string, string> = { biochemical: 'Bioquímica', genetic: 'Genética' };

// «VP · Bioquímica · 2005 · 2 enfermedades»; without a diagnosis, the family.
export function healthSummary(porphyria: Porphyria, conditions: number): string {
  const parts: string[] = [];
  if (porphyria.diagnosed) {
    parts.push(porphyria.type);
    parts.push(porphyria.tests.length ? porphyria.tests.map((t) => TESTS[t]).join(' y ') : MISSING);
    if (porphyria.year !== null) parts.push(String(porphyria.year));
  } else {
    parts.push(porphyria.family === 'cutaneous' ? 'Cutánea' : 'Aguda (hepática)', 'Sin diagnóstico');
  }
  if (conditions > 0) parts.push(count(conditions, 'enfermedad', 'enfermedades'));
  return parts.join(' · ');
}

// «O+ · Sin alergias · 1 contacto»; with nothing yet, «Sin añadir».
export function emergencySummary(emergency: EmergencyInfo | undefined): string {
  if (!emergency) return MISSING;
  const parts = [emergency.bloodType ? bloodLabel(emergency.bloodType) : MISSING];
  if (emergency.hasAllergies === true) parts.push(count(emergency.allergies.length, 'alergia', 'alergias'));
  if (emergency.hasAllergies === false) parts.push('Sin alergias');
  if (emergency.contacts.length) parts.push(count(emergency.contacts.length, 'contacto', 'contactos'));
  return parts.join(' · ');
}

const MODES: Record<string, string> = { system: 'Sistema', light: 'Claro', dark: 'Oscuro' };

// «Oscuro · Copia encendida».
export function accountSummary(appearance: string, cloudOn: boolean): string {
  return `${MODES[appearance] ?? MODES.system} · ${cloudOn ? 'Copia encendida' : 'Copia apagada'}`;
}
