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
});
