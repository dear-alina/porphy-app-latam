// Urine color (D169 of the prototype): five families, each with four shades from light to darkest, twenty
// in all. The day stores the flat index 0–19 (4 × family + shade). Every shade has its name in words, never
// only the color (RNF-19).
export const URINE_FAMILIES: readonly { readonly name: string; readonly color: string }[] = [
  { name: 'Amarillo claro', color: '#F8F1C4' },
  { name: 'Ámbar', color: '#E3BC3A' },
  { name: 'Ámbar oscuro', color: '#A86E1E' },
  { name: 'Marrón rojizo', color: '#6C381E' },
  { name: 'Vino', color: '#431B18' },
];

export const URINE_SHADES: readonly string[] = ['claro', 'medio', 'intenso', 'muy intenso'];

const COLORS: readonly string[] = [
  '#FBF8E6', '#F8F1C4', '#F4E7A0', '#F1DC7A',
  '#EDCF55', '#E3BC3A', '#D9A82C', '#CC9424',
  '#BC8020', '#A86E1E', '#94601E', '#80521D',
  '#7A4220', '#6C381E', '#5E2F1C', '#50271A',
  '#4E1F1B', '#431B18', '#381715', '#2E1311',
];

export type UrineShade = { readonly index: number; readonly family: number; readonly shade: number; readonly name: string; readonly color: string };

export function urineShade(index: number): UrineShade | null {
  if (!Number.isInteger(index) || index < 0 || index >= COLORS.length) return null;
  const family = Math.floor(index / URINE_SHADES.length);
  const shade = index % URINE_SHADES.length;
  return { index, family, shade, name: `${URINE_FAMILIES[family].name} · ${URINE_SHADES[shade]}`, color: COLORS[index] };
}

export function urineIndex(family: number, shade: number): number {
  return family * URINE_SHADES.length + shade;
}
