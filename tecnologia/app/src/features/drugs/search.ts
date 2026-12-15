import type { DrugClass, DrugEntry, DrugList } from '@/shared/domain/content';

// The drug lookup (RF-30, spec drug-lookup): pure, on the phone's own copy of the list, and never with an opinion
// of the app: what is shown is what the list says.
export type DrugHit = DrugEntry & { readonly class: DrugClass };

const plain = (text: string) => text.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ');

// From two letters, by active ingredient or brand, without accents or capitals. What starts with it goes first.
export function searchDrugs(list: DrugList, query: string): readonly DrugHit[] | null {
  const asked = plain(query);
  if (asked.length < 2) return null;
  const rank = (e: DrugEntry) => {
    const names = [e.name, ...e.brands].map(plain);
    if (names.some((n) => n.startsWith(asked))) return 0;
    return names.some((n) => n.includes(asked)) ? 1 : 2;
  };
  return list.entries
    .flatMap((entry) => {
      const found = list.classes.find((c) => c.code === entry.classCode);
      const r = rank(entry);
      return found && r < 2 ? [{ r, hit: { ...entry, class: found } }] : [];
    })
    .sort((a, b) => a.r - b.r || a.hit.name.localeCompare(b.hit.name, 'es'))
    .map((x) => x.hit);
}

// What was accepted before searching, kept on this phone: another wording or another list asks again.
export type Accepted = { readonly phrases: string; readonly list: string };
export const PHRASES = [
  'La app no decide qué es seguro para mí. Las clases vienen de la Porphyria Drug List.',
  'Que un medicamento no esté en la lista no quiere decir que sea seguro.',
  'Antes de tomar algo nuevo, lo hablo con mi especialista.',
] as const;
export const acceptanceOf = (list: DrugList): Accepted => ({ phrases: list.phrasesVersion, list: list.version });
export function isAccepted(accepted: Accepted | null, list: DrugList): boolean {
  return accepted?.phrases === list.phrasesVersion && accepted.list === list.version;
}
