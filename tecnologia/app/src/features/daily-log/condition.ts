// The person's other conditions (RF-07, D151 of the prototype): a name and one of six colors, told apart by
// the name too (never by colour alone).
export type Condition = {
  readonly id: string;
  readonly name: string;
  readonly color: ConditionColor;
  readonly archived: boolean;
  readonly createdAt: number;
};

export type ConditionColor = 'peach' | 'butter' | 'mint' | 'sky' | 'rose' | 'sand';

// Six even tones approved on the canvas on 09-12-2026 (board M6): each reaches 3:1 on white and on the dark
// surface, so the same dot works in both modes. The ids stay, so what was already logged changes color alone.
export const CONDITION_COLORS: readonly { id: ConditionColor; label: string; dot: string }[] = [
  { id: 'peach', label: 'Durazno', dot: '#D0694F' },
  { id: 'butter', label: 'Miel', dot: '#AD7F24' },
  { id: 'mint', label: 'Menta', dot: '#3E9474' },
  { id: 'sky', label: 'Cielo', dot: '#4A82C4' },
  { id: 'rose', label: 'Rosa', dot: '#C05D8C' },
  { id: 'sand', label: 'Arena', dot: '#A07E5C' },
];
export const PORPHYRIA_DOT = '#63499F';

export const dotOf = (color: ConditionColor) => CONDITION_COLORS.find((c) => c.id === color)?.dot ?? CONDITION_COLORS[0].dot;

// The same name always gives the same id, so a condition from onboarding is copied once, and adding a name
// already in the list finds it: «Diabetes», «diabetes» and «Diabétes » are one.
export function conditionId(name: string): string {
  const slug = name
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return `cond-${slug || 'sin-nombre'}`;
}

export const conditionName = (name: string) => {
  const t = name.trim().replace(/\s+/g, ' ');
  return t.charAt(0).toUpperCase() + t.slice(1);
};

// The first color nobody uses yet, then they repeat.
export function nextColor(conditions: readonly Condition[]): ConditionColor {
  const used = conditions.filter((c) => !c.archived).map((c) => c.color);
  return (CONDITION_COLORS.find((c) => !used.includes(c.id)) ?? CONDITION_COLORS[used.length % CONDITION_COLORS.length]).id;
}
