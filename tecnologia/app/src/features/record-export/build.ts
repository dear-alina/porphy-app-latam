import { valueText } from '@/shared/domain/field-value';
import type { FieldKind, FieldOption } from '@/shared/domain/profile';

// What «Llevarme mi registro» writes (spec record-export): a day per row in registro.csv, and everything in
// datos.json, with Spanish names and no internal code. Pure: the ViewModel brings what the phone keeps.
type Value = number | boolean | string;
export type ExportDay = {
  readonly entryDate: string;
  readonly symptoms: 'none' | 'some' | null;
  readonly values: Readonly<Record<string, Value>>;
  readonly mood: number | null;
  readonly erVisit: boolean;
  readonly hospitalStay: boolean;
  readonly period: boolean;
  readonly notes: Readonly<Record<string, string>>;
  readonly conditions: Readonly<Record<string, 'none' | 'some'>>;
};
export type ExportField = { readonly code: string; readonly label: string; readonly kind: FieldKind; readonly options?: readonly FieldOption[] };
export type ExportOwnField = ExportField & { readonly archived: boolean; readonly conditionId?: string; readonly createdAt: number };
export type ExportCondition = { readonly id: string; readonly name: string; readonly archived: boolean };
export type ExportLesion = {
  readonly id: string;
  readonly startDate: string;
  readonly closedDate: string | null;
  readonly place: string | null;
  readonly cause: string | null;
  readonly signs: readonly string[];
  readonly hours: string | null;
  readonly followUps: Readonly<Record<string, { readonly signs: readonly string[]; readonly compared: string | null }>>;
  readonly photos: readonly { readonly id: string; readonly date: string }[];
};
// Already in words: the name, the dose and the schedule as «Cuidados» shows them.
export type ExportTreatment = {
  readonly name: string;
  readonly kind: string;
  readonly status: string;
  readonly dose: string | null;
  readonly route: string | null;
  readonly schedule: string;
  readonly forCondition: string | null; // id of another condition; null: the porphyria
  readonly startedOn: string;
  readonly stoppedOn: string | null;
  readonly instructions: string;
  readonly doses: readonly { readonly date: string; readonly time: string; readonly answer: 'yes' | 'no' }[];
};
export type ExportInput = {
  readonly createdOn: string;
  readonly days: readonly ExportDay[];
  readonly fields: readonly ExportField[]; // of every type: a day keeps what was logged before changing type
  readonly ownFields: readonly ExportOwnField[];
  readonly conditions: readonly ExportCondition[];
  readonly lesions: readonly ExportLesion[];
  readonly lesionWords: readonly FieldOption[]; // places, signs, causes, comparisons and durations
  readonly photosHere: ReadonlySet<string>; // the photos that are on this phone
  readonly treatments: readonly ExportTreatment[];
};
export type ExportPhoto = { readonly id: string; readonly path: string };
export type ExportFiles = { readonly csv: string; readonly json: string; readonly photos: readonly ExportPhoto[] };

const MOODS = ['Muy mal', 'Mal', 'Normal', 'Bien', 'Muy bien'];
const GONE = 'Campo borrado'; // a value whose field was deleted: never its code
const yesNo = (v: boolean) => (v ? 'Sí' : 'No');
const ANSWER = { none: 'Sin síntomas', some: 'Con síntomas' };

const cell = (text: string) => (/[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text);

// One column per field with something logged. Two fields with the same name get a number, so none hides another.
function columnsOf(input: ExportInput): { field: ExportField; label: string }[] {
  const logged = new Set(input.days.flatMap((d) => [...Object.keys(d.values), ...Object.keys(d.notes)]));
  const names = new Map(input.conditions.map((c) => [c.id, c.name]));
  const own = input.ownFields.map((f) => ({ ...f, label: f.conditionId && names.has(f.conditionId) ? `${f.label} (${names.get(f.conditionId)})` : f.label }));
  const known = [...new Map([...input.fields, ...own].map((f) => [f.code, f])).values()];
  const gone = [...logged].filter((code) => !known.some((f) => f.code === code)).map((code): ExportField => ({ code, label: GONE, kind: 'pick' }));
  const seen = new Map<string, number>();
  return [...known, ...gone]
    .filter((f) => logged.has(f.code))
    .map((field) => {
      const n = (seen.get(field.label) ?? 0) + 1;
      seen.set(field.label, n);
      return { field, label: n === 1 ? field.label : `${field.label} (${n})` };
    });
}

export function buildExport(input: ExportInput): ExportFiles {
  const days = [...input.days].sort((a, b) => a.entryDate.localeCompare(b.entryDate));
  const columns = columnsOf(input);
  const word = (code: string) => input.lesionWords.find((w) => w.code === code)?.label ?? code;
  const conditionName = (id: string | null) => (id === null ? 'Mi porfiria' : (input.conditions.find((c) => c.id === id)?.name ?? 'Otra enfermedad'));
  const answered = input.conditions.filter((c) => days.some((d) => d.conditions[c.id]));
  const notes = (d: ExportDay) => columns.flatMap(({ field, label }) => (d.notes[field.code] ? [[label, d.notes[field.code]] as const] : []));

  const head = ['Fecha', 'Síntomas', ...columns.map((c) => c.label), ...answered.map((c) => c.name), 'Emergencia', 'Hospital', 'Periodo', 'Ánimo', 'Notas'];
  const rows = days.map((d) => [
    d.entryDate,
    d.symptoms ? ANSWER[d.symptoms] : '',
    ...columns.map(({ field }) => valueText(field, d.values[field.code])),
    ...answered.map((c) => (d.conditions[c.id] ? ANSWER[d.conditions[c.id]] : '')),
    yesNo(d.erVisit),
    yesNo(d.hospitalStay),
    yesNo(d.period),
    d.mood === null ? '' : (MOODS[d.mood - 1] ?? ''),
    notes(d)
      .map(([label, text]) => `${label}: ${text}`)
      .join(' / '),
  ]);
  // The mark at the start tells Excel the accents are UTF-8.
  const csv = `﻿${[head, ...rows].map((r) => r.map(cell).join(',')).join('\r\n')}\r\n`;

  const photos: ExportPhoto[] = [];
  const lesions = [...input.lesions]
    .sort((a, b) => a.startDate.localeCompare(b.startDate))
    .map((l, i) => ({
      Empezó: l.startDate,
      Cerró: l.closedDate,
      Lugar: l.place && word(l.place),
      Causa: l.cause && word(l.cause),
      'Qué se ve': l.signs.map(word),
      'Cuánto duró': l.hours && word(l.hours),
      Seguimiento: Object.entries(l.followUps)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([date, f]) => ({ Fecha: date, 'Qué se ve': f.signs.map(word), Comparada: f.compared && word(f.compared) })),
      Fotos: l.photos.map((p, n) => {
        if (!input.photosHere.has(p.id)) return { Fecha: p.date, Archivo: null };
        const path = `fotos/${p.date} lesión ${i + 1} foto ${n + 1}.jpg`;
        photos.push({ id: p.id, path });
        return { Fecha: p.date, Archivo: path };
      }),
    }));

  const ownField = (f: ExportOwnField) => ({
    Nombre: f.label,
    'Se sigue anotando': yesNo(!f.archived),
    Historial: days.flatMap((d) => (d.values[f.code] === undefined && !d.notes[f.code] ? [] : [{ Fecha: d.entryDate, Valor: valueText(f, d.values[f.code]) || null, Nota: d.notes[f.code] ?? null }])),
  });
  const data = {
    'Creado el': input.createdOn,
    Registro: days.map((d) => ({
      Fecha: d.entryDate,
      Síntomas: d.symptoms && ANSWER[d.symptoms],
      Campos: Object.fromEntries(columns.flatMap(({ field, label }) => (d.values[field.code] === undefined ? [] : [[label, valueText(field, d.values[field.code])]]))),
      'Otras enfermedades': Object.fromEntries(answered.flatMap((c) => (d.conditions[c.id] ? [[c.name, ANSWER[d.conditions[c.id]]]] : []))),
      Emergencia: yesNo(d.erVisit),
      Hospital: yesNo(d.hospitalStay),
      Periodo: yesNo(d.period),
      Ánimo: d.mood === null ? null : (MOODS[d.mood - 1] ?? null),
      Notas: Object.fromEntries(notes(d)),
    })),
    'Campos propios': input.ownFields.filter((f) => !f.conditionId).map(ownField),
    'Otras enfermedades': input.conditions.map((c) => ({ Nombre: c.name, Archivada: yesNo(c.archived), 'Campos propios': input.ownFields.filter((f) => f.conditionId === c.id).map(ownField) })),
    Lesiones: lesions,
    Tratamientos: input.treatments.map((t) => ({
      Nombre: t.name,
      Tipo: t.kind,
      Para: conditionName(t.forCondition),
      Estado: t.status,
      Dosis: t.dose,
      'Cómo se toma': t.route,
      Cuándo: t.schedule,
      'Empecé el': t.startedOn,
      'Dejé el': t.stoppedOn,
      Indicaciones: t.instructions || null,
      Tomas: [...t.doses].sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`)).map((d) => ({ Fecha: d.date, Hora: d.time, Respuesta: yesNo(d.answer === 'yes') })),
    })),
  };
  return { csv, json: JSON.stringify(data, null, 2), photos };
}
