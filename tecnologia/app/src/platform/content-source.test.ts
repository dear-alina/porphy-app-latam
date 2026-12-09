import type { Division } from '@/shared/domain/country';
import { createMemoryContentSource } from './content-source.memory';

describe('memory content source', () => {
  const content = createMemoryContentSource();

  it('provides Peru with its age of majority and three levels (ADR-007)', () => {
    const peru = content.country();
    expect(peru.code).toBe('PE');
    expect(peru.adultAge).toBe(18);
    expect(peru.levels).toEqual(['Departamento', 'Provincia', 'Distrito']);
  });

  it('carries the official ubigeo: 25 departments and every child under an existing parent', () => {
    const deps = content.country().divisions;
    expect(deps).toHaveLength(25);
    const provinces: Division[] = deps.flatMap((d) => [...(d.children ?? [])]);
    const districts: Division[] = provinces.flatMap((p) => [...(p.children ?? [])]);
    expect(provinces).toHaveLength(196);
    expect(districts).toHaveLength(1891);
    for (const d of deps) for (const p of d.children ?? []) {
      expect(p.code.startsWith(d.code)).toBe(true);
      for (const x of p.children ?? []) expect(x.code.startsWith(p.code)).toBe(true);
    }
    expect(deps.find((d) => d.code === '08')?.name).toBe('Cusco');
  });

  it('marks the legal texts as provisional (RF-48)', () => {
    const legal = content.legalTexts();
    expect(legal.version.startsWith('0-provisional')).toBe(true);
    expect(legal.privacy).toMatch(/Texto provisional/);
  });

  it('gives the person a readable version, not the identifier', () => {
    expect(content.legalTexts().versionLabel).toBe('provisional · diciembre de 2026');
  });

  it('gives the acute types their three fields, no light and no skin (RF-16)', () => {
    const aip = content.logFor('AIP');
    expect(aip.symptoms.map((f) => f.label)).toEqual(['Dolor abdominal', 'Color de la orina', 'Cansancio']);
    expect(aip.light).toBeNull();
    expect(aip.skin).toEqual([]);
    expect(aip.pain?.code).toBe('abdominal-pain');
    expect(aip.suggestions).toEqual([]);
    expect(content.logFor('hepatic-general')).toEqual(aip);
  });

  it('suggests pain beyond the belly and headache in VP', () => {
    expect(content.logFor('VP').suggestions.map((f) => f.label)).toEqual(['Dolor de espalda, brazos o piernas', 'Dolor de cabeza']);
  });

  it('asks EPP the burn, the warning signs and where the light was', () => {
    const epp = content.logFor('EPP');
    expect(epp.skin.map((f) => f.code)).toEqual(['burn-intensity', 'warning-signs']);
    expect(epp.skin[1].options?.[0].label).toBe('Menos de 5 min');
    expect(epp.light?.map((f) => f.code)).toEqual(['light-minutes', 'light-protection', 'light-where']);
    expect(epp.pain?.code).toBe('burn-intensity');
    expect(epp.suggestions.map((f) => f.label)).toEqual(['Picazón']);
    expect(content.logFor('XLP')).toEqual(epp);
  });

  it('asks PCT and the cutaneous family the skin pain and the light, without the glass', () => {
    for (const type of ['PCT', 'cutaneous-general'] as const) {
      const log = content.logFor(type);
      expect(log.skin.map((f) => f.code)).toEqual(['skin-pain']);
      expect(log.light?.map((f) => f.code)).toEqual(['light-minutes', 'light-protection']);
      expect(log.suggestions.map((f) => f.label)).toEqual(['Color de la orina', 'Picazón o ardor', 'Cansancio']);
    }
  });

  it('knows the codes of every type, so a type change keeps what was logged', () => {
    const codes = content.allLogCodes();
    for (const code of ['abdominal-pain', 'burn-intensity', 'skin-pain', 'light-where', 'anxiety']) expect(codes.has(code)).toBe(true);
    expect(codes.has('headache')).toBe(false); // a suggestion becomes a field only when she adds it
  });

  it('knows the symptom codes of every type, without the light nor the mood (RF-19)', () => {
    const codes = content.allSymptomCodes();
    for (const code of ['abdominal-pain', 'burn-intensity', 'skin-pain', 'warning-signs', 'fatigue', 'itch']) expect(codes.has(code)).toBe(true);
    for (const code of ['light-minutes', 'light-protection', 'light-where', 'anxiety']) expect(codes.has(code)).toBe(false);
  });

  describe('skin lesions (RF-23)', () => {
    const labels = (type: Parameters<typeof content.logFor>[0]) => content.logFor(type).lesion?.signs.map((o) => o.label) ?? [];

    it('the acute types have no lesions', () => {
      for (const type of ['AIP', 'ADP', 'hepatic-general'] as const) expect(content.logFor(type).lesion).toBeNull();
    });

    it('VP and HCP have lesions with blisters and no skin scale', () => {
      for (const type of ['VP', 'HCP'] as const) {
        const log = content.logFor(type);
        expect(log.lesion?.noun).toBe('lesión');
        expect(log.skin).toEqual([]);
        expect(labels(type)).toEqual(['Ampollas nuevas', 'Enrojecimiento', 'Piel frágil', 'Piel rota', 'Heridas abiertas']);
        expect(log.lesion?.causes.map((o) => o.label)).toEqual(['Sol', 'Roce', 'Golpe', 'No sé']);
      }
    });

    it('CEP, HEP and PCT have lesions with blisters', () => {
      for (const type of ['CEP', 'HEP', 'PCT'] as const) expect(labels(type)).toContain('Ampollas nuevas');
    });

    it('EPP and XLP have burning reactions, never «Ampollas nuevas»', () => {
      for (const type of ['EPP', 'XLP'] as const) {
        const lesion = content.logFor(type).lesion!;
        expect(lesion.noun).toBe('reacción de ardor');
        expect(lesion.signs.map((o) => o.label)).toEqual(['Enrojecimiento', 'Hinchazón', 'Piel tirante']);
        expect(lesion.causes.map((o) => o.label)).toEqual(['Sol', 'Por una ventana', 'Luz de interior', 'No sé']);
      }
    });

    it('the cutaneous family never mentions blisters', () => {
      const lesion = content.logFor('cutaneous-general').lesion!;
      expect(lesion.noun).toBe('reacción de la piel');
      expect([...lesion.signs, ...lesion.causes].some((o) => /ampolla/i.test(o.label))).toBe(false);
    });
  });
});

