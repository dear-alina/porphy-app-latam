import { isFor } from '@/shared/domain/content';
import type { Division } from '@/shared/domain/country';
import { ALL_PROFILES } from '@/shared/domain/profile';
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

  it('gives Peru its emergency numbers (RF-27)', () => {
    expect(content.country().emergency).toEqual({
      medical: { label: 'Emergencias médicas', number: '106' },
      others: [
        { label: 'Bomberos', number: '116' },
        { label: 'Policía', number: '105' },
      ],
    });
  });

  it('marks the pain fields (CU-04 4b)', () => {
    expect([...content.pain()].sort()).toEqual(['abdominal-pain', 'headache', 'limb-pain', 'skin-pain']);
  });

  describe.each(ALL_PROFILES)('the information for %s', (type) => {
    const info = content.typeInfo(type);
    const general = type === 'hepatic-general' || type === 'cutaneous-general';

    it('has a header, triggers and texts that declare the type, each with its source and review date (RF-11)', () => {
      expect(info.name).not.toBe('');
      expect(info.summary).not.toBe('');
      expect(info.triggers.length).toBeGreaterThan(0);
      expect(info.texts.length).toBeGreaterThan(0);
      for (const t of info.texts) {
        expect(t.types.length).toBeGreaterThan(0);
        expect(isFor(t.types, type)).toBe(true);
        expect(t.reviewedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        expect(t.source).not.toBe('');
        expect(`${t.title} ${t.body}`).not.toMatch(/sintétic|muestra|provisional/i);
      }
    });

    it(general ? 'is the family information, with no abbreviation nor gene' : 'carries its abbreviation and its gene', () => {
      expect(info.general).toBe(general);
      if (general) {
        expect(info.abbr).toBeNull();
        expect(info.gene).toBeNull();
        expect(info.name).toMatch(/^Sobre la porfiria (hepática|cutánea)$/);
        // Nothing of a specific type.
        for (const t of info.texts) expect(t.types.every((a) => a === 'hepatic' || a === 'cutaneous')).toBe(true);
      } else {
        expect(info.abbr).toBe(type);
        expect(info.gene).not.toBeNull();
        for (const t of info.texts) expect(t.types).toContain(type);
      }
    });

    it('lists only the videos of the type, with an address without parameters (RF-44)', () => {
      const videos = content.videos(type);
      expect(videos).toHaveLength(1);
      for (const v of videos) {
        expect(isFor(v.types, type)).toBe(true);
        expect(v.url).toMatch(/^https:\/\/porphyapp-latam\.web\.app\/contenido\/videos\/[a-z0-9-]+\.mp4$/);
      }
    });

    it('has the hemin guide only for the confirmed acute types', () => {
      const guide = content.heminGuide(type);
      if (['AIP', 'VP', 'HCP', 'ADP'].includes(type)) expect(guide?.sections.map((s) => s.title)).toEqual(['Dosis', 'Preparación', 'Administración']);
      else expect(guide).toBeNull();
    });
  });

  it('EPP says «Cutánea» and «EPP · gen FECH»', () => {
    const epp = content.typeInfo('EPP');
    expect([epp.familyLabel, epp.name, `${epp.abbr} · gen ${epp.gene}`]).toEqual(['Cutánea', 'Protoporfiria eritropoyética', 'EPP · gen FECH']);
  });

  it('the drug list has its versions, and every entry a class of the list', () => {
    const list = content.drugList();
    expect(list.version).toBe('2026-12');
    expect(list.phrasesVersion).not.toBe('');
    const classes = new Set(list.classes.map((c) => c.code));
    for (const e of list.entries) {
      expect(classes.has(e.classCode)).toBe(true);
      expect(e.brands.length).toBeGreaterThan(0);
    }
    expect(list.entries.find((e) => e.name === 'Ibuprofeno')?.brands).toContain('Advil');
  });

  it('events say who they are for, and the links carry no data', () => {
    expect(content.events().some((e) => e.audience === 'all')).toBe(true);
    expect(content.events().some((e) => e.audience === 'AIP')).toBe(true);
    for (const e of content.events()) expect(Number.isNaN(Date.parse(e.startsAt))).toBe(false);
    expect(content.links()).toMatchObject({ library: 'https://www.porfiria.lat/porfiria', specialists: 'https://www.porfiria.lat/app', site: 'https://www.porfiria.lat' });
    // Every type and family has its page, all on porfiria.lat (each one answered 200 on 15-12-2026).
    expect(Object.keys(content.links().byType).sort()).toEqual(['ADP', 'AIP', 'CEP', 'EPP', 'HCP', 'HEP', 'PCT', 'VP', 'XLP', 'cutaneous-general', 'hepatic-general']);
    expect(Object.values(content.links().byType).every((u) => u.startsWith('https://www.porfiria.lat/'))).toBe(true);
  });
});

