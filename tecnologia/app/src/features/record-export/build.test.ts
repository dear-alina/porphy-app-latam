import { buildExport, type ExportDay, type ExportInput } from './build';

const day = (entryDate: string, over: Partial<ExportDay> = {}): ExportDay => ({
  entryDate,
  symptoms: 'some',
  values: {},
  mood: null,
  erVisit: false,
  hospitalStay: false,
  period: false,
  notes: {},
  conditions: {},
  ...over,
});
const TINGLING = { code: 'own-1', label: 'Hormigueo en las manos', kind: 'scale' as const, archived: false, createdAt: 1 };
const input = (over: Partial<ExportInput> = {}): ExportInput => ({
  createdOn: '2026-12-14',
  days: [],
  fields: [{ code: 'abdominal-pain', label: 'Dolor abdominal', kind: 'scale' }],
  ownFields: [],
  conditions: [],
  lesions: [],
  lesionWords: [],
  photosHere: new Set(),
  treatments: [],
  ...over,
});
const lines = (csv: string) => csv.replace('\uFEFF', '').trim().split('\r\n');

describe('what the export has', () => {
  it('an own field is a column with its five values, and has its history', () => {
    const days = [1, 2, 3, 4, 5].map((n) => day(`2026-12-0${n}`, { values: { 'own-1': n }, notes: n === 5 ? { 'own-1': 'Al despertar, "fuerte"' } : {} }));
    const { csv, json } = buildExport(input({ days, ownFields: [TINGLING] }));
    const [head, ...rows] = lines(csv);
    expect(head.split(',')[2]).toBe('Hormigueo en las manos');
    expect(rows.map((r) => r.split(',')[2])).toEqual(['1 de 10', '2 de 10', '3 de 10', '4 de 10', '5 de 10']);
    expect(rows[4]).toContain('"Hormigueo en las manos: Al despertar, ""fuerte"""');
    const own = JSON.parse(json)['Campos propios'][0];
    expect(own.Historial).toHaveLength(5);
    expect(own.Historial[4]).toEqual({ Fecha: '2026-12-05', Valor: '5 de 10', Nota: 'Al despertar, "fuerte"' });
  });

  it('an archived condition, and its stopped treatment with its three doses', () => {
    const { json } = buildExport(
      input({
        conditions: [{ id: 'cond-migrana', name: 'Migraña', archived: true }],
        ownFields: [{ ...TINGLING, code: 'own-2', label: 'Aura', kind: 'yes-no', conditionId: 'cond-migrana' }],
        treatments: [
          {
            name: 'Propranolol',
            kind: 'Medicamento',
            status: 'Detenido',
            dose: '40 mg',
            route: 'Por boca',
            schedule: 'Todos los días',
            forCondition: 'cond-migrana',
            startedOn: '2026-10-01',
            stoppedOn: '2026-11-01',
            instructions: '',
            doses: [3, 1, 2].map((n) => ({ date: `2026-10-0${n}`, time: '09:00', answer: 'yes' as const })),
          },
        ],
      }),
    );
    const data = JSON.parse(json);
    expect(data['Otras enfermedades'][0]).toMatchObject({ Nombre: 'Migraña', Archivada: 'Sí', 'Campos propios': [{ Nombre: 'Aura' }] });
    expect(data.Tratamientos[0]).toMatchObject({ Para: 'Migraña', Estado: 'Detenido', 'Empecé el': '2026-10-01', 'Dejé el': '2026-11-01' });
    expect(data.Tratamientos[0].Tomas.map((t: { Fecha: string }) => t.Fecha)).toEqual(['2026-10-01', '2026-10-02', '2026-10-03']);
  });

  it('marks, mood, another condition and a lesion, in Spanish and without a code', () => {
    const days = [day('2026-12-01', { values: { 'abdominal-pain': 7, 'own-9': 3 }, mood: 2, erVisit: true, conditions: { 'cond-asma': 'some' } })];
    const files = buildExport(
      input({
        days,
        conditions: [{ id: 'cond-asma', name: 'Asma', archived: false }],
        lesions: [
          {
            id: 'les-1',
            startDate: '2026-12-01',
            closedDate: null,
            place: 'hands',
            cause: null,
            signs: ['blister', 'Se ve roja'],
            hours: null,
            followUps: {},
            photos: [
              { id: 'ph-1', date: '2026-12-01' },
              { id: 'ph-2', date: '2026-12-02' },
            ],
          },
        ],
        lesionWords: [
          { code: 'hands', label: 'Manos' },
          { code: 'blister', label: 'Ampolla' },
        ],
        photosHere: new Set(['ph-1']),
      }),
    );
    expect(lines(files.csv)).toEqual(['Fecha,Síntomas,Dolor abdominal,Campo borrado,Asma,Emergencia,Hospital,Periodo,Ánimo,Notas', '2026-12-01,Con síntomas,7 de 10,3,Con síntomas,Sí,No,No,Mal,']);
    expect(files.photos).toEqual([{ id: 'ph-1', path: 'fotos/2026-12-01 lesión 1 foto 1.jpg' }]);
    expect(files.csv + files.json).not.toMatch(/abdominal-pain|own-9|cond-asma|hands|blister|les-1|ph-1/);
  });
});
