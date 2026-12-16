import type { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';
import { fonts, makeStyles, radii, sizes, space } from './theme';

// The one pill of the app (decision 15 of v1-perfil-y-cuenta): the one of «Lesión nueva». 48 dp high, no ✓:
// the chosen one has a thicker border in the primary color and bold text, so it never depends on color alone.

export type PillOption<T extends string> = { value: T; label: string; wide?: boolean };

type PillRole = 'radio' | 'checkbox' | 'button';

// One pill. `fill`: it takes an equal share of its row (the grid layout).
export function Pill({ label, on, onPress, role = 'checkbox', fill, accessibilityLabel }: { label: string; on: boolean; onPress: () => void; role?: PillRole; fill?: boolean; accessibilityLabel?: string }) {
  const styles = useStyles();
  const state = role === 'radio' ? { selected: on, checked: on } : role === 'checkbox' ? { checked: on } : undefined;
  return (
    <Pressable accessibilityRole={role} accessibilityLabel={accessibilityLabel ?? label} accessibilityState={state} onPress={onPress} style={[styles.pill, on && styles.pillOn, fill && styles.fill]}>
      <Text numberOfLines={1} style={[styles.text, on && styles.textOn]}>{label}</Text>
    </Pressable>
  );
}

// The dashed «+ Añadir …» pill: a button with the same shape. `size="field"`: beside an outlined field, as tall as it
// (56 dp, decision 21).
export function AddPill({
  label,
  onPress,
  accessibilityLabel,
  icon,
  size,
  disabled,
}: {
  label: string;
  onPress: () => void;
  accessibilityLabel?: string;
  icon?: ReactNode;
  size?: 'field';
  disabled?: boolean;
}) {
  const styles = useStyles();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.pill, styles.add, size === 'field' && styles.addField, disabled && styles.addOff]}>
      {icon}
      <Text style={styles.addText}>{label}</Text>
    </Pressable>
  );
}

// Lays the pills out: wrapped (`columns` absent), or in a grid of equal columns so a few short options fill
// the row. An option marked `wide` takes a whole row of its own («No lo sé»).
function PillRows<T extends string>({ options, columns, render }: { options: readonly PillOption<T>[]; columns?: number; render: (o: PillOption<T>, fill: boolean) => ReactNode }) {
  const styles = useStyles();
  if (!columns) return <View style={styles.wrap}>{options.map((o) => render(o, false))}</View>;
  const grid = options.filter((o) => !o.wide);
  const wide = options.filter((o) => o.wide);
  const rows: PillOption<T>[][] = [];
  for (let i = 0; i < grid.length; i += columns) rows.push(grid.slice(i, i + columns));
  return (
    <View style={styles.grid}>
      {rows.map((row, i) => (
        <View key={i} style={styles.row}>
          {row.map((o) => render(o, true))}
          {Array.from({ length: columns - row.length }, (_, j) => (
            <View key={`gap-${j}`} style={styles.fill} />
          ))}
        </View>
      ))}
      {wide.map((o) => (
        <View key={o.value} style={styles.row}>
          {render(o, true)}
        </View>
      ))}
    </View>
  );
}

// One choice out of a few (a radio group). Tapping the chosen one again keeps it.
export function PillGroup<T extends string>({ label, options, value, onChange, columns }: { label: string; options: readonly PillOption<T>[]; value: T | null; onChange: (v: T) => void; columns?: number }) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label}>
      <PillRows options={options} columns={columns} render={(o, fill) => <Pill key={o.value} label={o.label} on={o.value === value} role="radio" fill={fill} onPress={() => onChange(o.value)} />} />
    </View>
  );
}

// Several choices (checkboxes).
export function PillChecks<T extends string>({ label, options, value, onChange, columns }: { label: string; options: readonly PillOption<T>[]; value: readonly T[]; onChange: (v: T[]) => void; columns?: number }) {
  return (
    <View accessibilityLabel={label}>
      <PillRows
        options={options}
        columns={columns}
        render={(o, fill) => {
          const on = value.includes(o.value);
          return <Pill key={o.value} label={o.label} on={on} fill={fill} onPress={() => onChange(on ? value.filter((v) => v !== o.value) : [...value, o.value])} />;
        }}
      />
    </View>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: space.pill },
  grid: { gap: space.pill },
  row: { flexDirection: 'row', gap: space.pill },
  fill: { flex: 1, flexBasis: 0 },
  pill: {
    minHeight: sizes.touch,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: colors.outlineVariant,
    backgroundColor: colors.surface,
    borderRadius: radii.pill,
    paddingHorizontal: 13,
    paddingVertical: 6,
  },
  pillOn: { borderWidth: 2, borderColor: colors.primary, backgroundColor: colors.soft, paddingHorizontal: 12.5 },
  text: { fontFamily: fonts.bodySemi, fontSize: 13, lineHeight: 17, color: colors.onSurfaceVariant, textAlign: 'center' },
  textOn: { fontFamily: fonts.bodyBold, color: colors.primary },
  add: { borderStyle: 'dashed', alignSelf: 'flex-start', flexDirection: 'row', gap: 4 },
  addText: { fontFamily: fonts.bodySemi, fontSize: 13, lineHeight: 17, color: colors.link },
  addField: { minHeight: sizes.field, alignSelf: 'auto', paddingHorizontal: 16 },
  addOff: { opacity: 0.45 },
}));
