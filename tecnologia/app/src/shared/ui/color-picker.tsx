import { Feather } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';
import { fonts, makeStyles, sizes, space, useTheme } from './theme';

export type ColorOption<T extends string> = { readonly id: T; readonly label: string; readonly dot: string };

// One color out of six (decision 14 of v1-perfil-y-cuenta): six circles in a row, 36 dp to see and 48 to tap.
// The chosen one has an indigo ring and a white ✓ inside, and its name is read above: «Color: Menta». TalkBack
// reads each name and whether it is chosen, so the color is never the only clue.
export function ColorPicker<T extends string>({ label, options, value, onChange }: { label: string; options: readonly ColorOption<T>[]; value: T; onChange: (v: T) => void }) {
  const styles = useStyles();
  const { colors } = useTheme();
  const chosen = options.find((o) => o.id === value);
  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>
        {label}: <Text style={styles.chosen}>{chosen?.label ?? ''}</Text>
      </Text>
      <View accessibilityRole="radiogroup" accessibilityLabel={label} style={styles.row}>
        {options.map((o) => {
          const on = o.id === value;
          return (
            <Pressable
              key={o.id}
              accessibilityRole="radio"
              accessibilityLabel={o.label}
              accessibilityState={{ selected: on, checked: on }}
              onPress={() => onChange(o.id)}
              style={styles.target}>
              <View style={[styles.ring, on && styles.ringOn]}>
                <View style={[styles.dot, { backgroundColor: o.dot }]}>{on && <Feather name="check" size={18} color={colors.onPrimary} />}</View>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  wrap: { gap: space.pill },
  label: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.onSurfaceVariant },
  chosen: { fontFamily: fonts.bodySemi, color: colors.onSurface },
  row: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: space.pill },
  target: { width: sizes.touch, height: sizes.touch, alignItems: 'center', justifyContent: 'center' },
  ring: { width: 46, height: 46, borderRadius: 23, borderWidth: 2, borderColor: 'transparent', alignItems: 'center', justifyContent: 'center' },
  ringOn: { borderColor: colors.primary },
  dot: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
}));
