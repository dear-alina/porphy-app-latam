import { createMemoryContentSource } from '@/platform/content-source.memory';
import { syntheticProfile } from '@/platform/services.memory';
import type { PatientProfile, PorphyriaType } from '@/shared/domain/profile';
import { ALL_PROFILES } from '@/shared/domain/profile';
import { allRows, buildCard, needsSetup, type CardDay, type CardInput } from './card-rows';

const content = createMemoryContentSource();
const TODAY = '2026-12-14';

const day = (entryDate: string, over: Partial<CardDay> = {}): CardDay => ({ entryDate, symptoms: 'some', values: {}, conditions: {}, hospitalStay: false, ...over });

function input(type: PorphyriaType, over: Partial<CardInput> = {}, profile: Partial<PatientProfile> = {}): CardInput {
  const base = { ...syntheticProfile(type), givenNames: 'Ana', familyNames: 'Pérez Ríos', birthDate: '1996-03-14', ...profile };
  const log = content.logFor(type);
  return {
    profile: base,
    typeName: base.porphyria.diagnosed ? content.typeInfo(type).name : null,
    acute: ['AIP', 'VP', 'HCP', 'ADP', 'hepatic-general'].includes(type),
    guide: content.heminGuide(type),
    today: TODAY,
    days: [],
    fields: [...log.skin, ...log.symptoms, ...log.suggestions],
    conditions: [],
    doses: [],
    ...over,
  };
}

const row = (card: ReturnType<typeof buildCard>, key: string) => allRows(card).find((r) => r.key === key);

describe('the rows of the card', () => {
  it('a person with everything: the name first, the type as the title, the allergies and the blood type, the last stay', () => {
    const card = buildCard(
      input(
        'PCT',
        { days: [day('2026-12-02', { hospitalStay: true }), day('2026-11-20', { hospitalStay: true })] },
        {
          emergency: { bloodType: 'O+', hasAllergies: true, allergies: ['Penicilina'], heightCm: null, weightKg: null, contacts: [{ givenNames: 'Rosa', familyNames: 'Salas', phone: '+51 987654321' }] },
        },
      ),
    );
    expect(card.headline).toBe('Ana Pérez Ríos · nació el 14/03/1996');
    expect(card.title).toBe('Porfiria cutánea tarda (PCT)');
    expect(card.diagnosisLine).toBe('Diagnóstico en 2020');
    expect(card.allergies.value).toBe('Penicilina');
    expect(card.bloodType.value).toBe('O+');
    expect(row(card, 'hospital')?.value).toBe('2 de diciembre de 2026');
    expect(row(card, 'contacts')?.value).toMatch(/^Rosa Salas · \+51 /);
    expect(card.complete).toBe(true);
  });

  it('a row without a value is null, so it says «Aún no añadido»', () => {
    const card = buildCard(input('AIP'));
    for (const key of ['specialist', 'contacts', 'conditions', 'surgeries', 'hospital', 'last-logged', 'blood', 'allergies']) expect(row(card, key)?.value).toBeNull();
    expect(card.complete).toBe(false);
  });

  it('«No» to allergies is an answer', () => {
    const card = buildCard(input('AIP', {}, { emergency: { bloodType: 'unknown', hasAllergies: false, allergies: [], heightCm: null, weightKg: null, contacts: [] } }));
    expect(card.allergies.value).toBe('Ninguna');
    expect(card.bloodType.value).toBe('No lo sé');
  });

  it('the last thing logged leaves out the mood, the notes and the period', () => {
    // The day carries what the store keeps; the card's day type has no mood, notes nor period to read.
    const yesterday = { ...day('2026-12-13', { values: { 'abdominal-pain': 7, anxiety: 8 } }), mood: 2, notes: { x: 'una nota' }, period: true };
    const card = buildCard(input('AIP', { days: [day('2026-12-10', { values: { fatigue: true } }), yesterday] }));
    expect(row(card, 'last-logged')?.value).toBe('Ayer · Dolor abdominal 7');
  });

  it('names several symptoms, another condition and «Sin síntomas»', () => {
    const withMore = buildCard(
      input('AIP', {
        days: [day(TODAY, { values: { 'abdominal-pain': 7, fatigue: true, 'urine-color': 5 }, conditions: { 'cond-asma': 'some' } })],
        conditions: [{ id: 'cond-asma', name: 'Asma', archived: false }],
      }),
    );
    expect(row(withMore, 'last-logged')?.value).toMatch(/^Hoy · Dolor abdominal 7, Color de la orina: .+, Cansancio, Asma$/);
    const none = buildCard(input('AIP', { days: [day('2026-12-01', { symptoms: 'none' })] }));
    expect(row(none, 'last-logged')?.value).toBe('1 de diciembre de 2026 · Sin síntomas');
  });

  it('the last dose is the last «Sí, lo tomé», and a treatment never taken says so', () => {
    const card = buildCard(
      input('AIP', {
        doses: [
          { treatment: 'Givlaari', last: { date: '2026-12-07', time: '09:00' } },
          { treatment: 'Glucosa', last: null },
        ],
      }),
    );
    expect(row(card, 'dose-0')).toEqual({ key: 'dose-0', label: 'Última toma · Givlaari', value: '7 de diciembre de 2026, 09:00' });
    expect(row(card, 'dose-1')?.value).toBeNull();
  });

  it('archived conditions are left out; surgeries say their date', () => {
    const card = buildCard(
      input(
        'VP',
        {
          conditions: [
            { id: 'a', name: 'Hipotiroidismo', archived: false },
            { id: 'b', name: 'Asma', archived: true },
          ],
        },
        {
          surgeries: [
            { name: 'Apendicectomía', year: 2019, month: 3 },
            { name: 'Cesárea', year: 2021, month: null },
            { name: 'Amígdalas', year: null, month: null },
          ],
          specialist: { name: 'Dra. Luz Vega', phone: '+51 912345678', specialty: 'Hematología' },
        },
      ),
    );
    expect(row(card, 'conditions')?.value).toBe('Hipotiroidismo');
    expect(row(card, 'surgeries')?.value).toBe('Apendicectomía (marzo de 2019), Cesárea (2021), Amígdalas');
    expect(row(card, 'specialist')?.value).toMatch(/^Dra\. Luz Vega · Hematología · \+51 /);
  });

  it.each(ALL_PROFILES)('%s has the same rows, in the same order', (type) => {
    const card = buildCard(input(type));
    expect(allRows(card).map((r) => r.label)).toEqual([
      'Nombre',
      'Fecha de nacimiento',
      'Tipo de porfiria',
      'Diagnóstico',
      'Grupo sanguíneo',
      'Alergias',
      'Otras enfermedades',
      'Cirugías',
      'Última hospitalización',
      'Lo último registrado',
      'Especialista',
      'Contactos',
    ]);
    expect(card.groups.map((g) => g.title)).toEqual([null, 'Historial médico', 'De su registro', null]);
  });

  it('without a diagnosis the title is the family', () => {
    const hepatic = buildCard(input('hepatic-general'));
    expect([hepatic.title, hepatic.diagnosisLine]).toEqual(['Porfiria aguda (hepática)', 'Sin diagnóstico confirmado']);
    expect(buildCard(input('cutaneous-general')).title).toBe('Porfiria cutánea');
  });
});

describe('the hemin guide and the drug notice', () => {
  it.each(['AIP', 'VP', 'HCP', 'ADP'] as const)('%s confirmed has the guide and the notice', (type) => {
    const card = buildCard(input(type));
    expect(card.guide?.title).toBe('Guía para urgencias');
    expect(card.drugNotice).toBe(true);
  });

  it('the hepatic family has the notice and no guide', () => {
    const card = buildCard(input('hepatic-general'));
    expect(card.guide).toBeNull();
    expect(card.drugNotice).toBe(true);
  });

  it.each(['PCT', 'CEP', 'HEP', 'EPP', 'XLP', 'cutaneous-general'] as const)('%s has neither', (type) => {
    const card = buildCard(input(type));
    expect(card.guide).toBeNull();
    expect(card.drugNotice).toBe(false);
  });
});

describe('the first-time form', () => {
  it('is asked only without blood type nor allergies, and never again once skipped', () => {
    const empty = buildCard(input('AIP'));
    expect(needsSetup(empty, false)).toBe(true);
    expect(needsSetup(empty, true)).toBe(false);
    const some = buildCard(input('AIP', {}, { emergency: { bloodType: 'O+', hasAllergies: null, allergies: [], heightCm: null, weightKg: null, contacts: [] } }));
    expect(needsSetup(some, false)).toBe(false);
    expect(some.complete).toBe(false);
  });
});
