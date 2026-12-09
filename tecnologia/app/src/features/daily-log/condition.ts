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

export const CONDITION_COLORS: readonly { id: ConditionColor; label: string; dot: string }[] = [
  { id: 'peach', label: 'Durazno', dot: '#C8643C' },
  { id: 'butter', label: 'Mantequilla', dot: '#A9821A' },
  { id: 'mint', label: 'Menta', dot: '#2F8A5C' },
  { id: 'sky', label: 'Cielo', dot: '#3B73B0' },
  { id: 'rose', label: 'Rosa', dot: '#B5486E' },
  { id: 'sand', label: 'Arena', dot: '#8A6A45' },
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
