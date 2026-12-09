import { Feather } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';
import { fonts, makeStyles, radii, sizes, useTheme } from './theme';

export type ColorOption<T extends string> = { readonly id: T; readonly label: string; readonly dot: string };

// One color out of six, chosen by its name (board M6d): six 56 dp buttons in two rows of three, each with its
// dot and its name; the chosen one has an indigo border, ✓ and its name in bold. TalkBack reads the name and
// whether it is chosen, so the color is never the only clue.
export function ColorPicker<T extends string>({ label, options, value, onChange }: { label: string; options: readonly ColorOption<T>[]; value: T; onChange: (v: T) => void }) {
  const styles = useStyles();
  const { colors, type } = useTheme();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={styles.grid}>
      {options.map((o) => {
        const on = o.id === value;
        return (
          <Pressable
            key={o.id}
            accessibilityRole="radio"
            accessibilityLabel={o.label}
            accessibilityState={{ selected: on, checked: on }}
            onPress={() => onChange(o.id)}
            style={[styles.option, on && styles.optionOn]}>
            <View style={[styles.dot, { backgroundColor: o.dot }]} />
            <Text numberOfLines={1} style={[type.control, styles.name, on && styles.nameOn]}>
              {o.label}
            </Text>
            {on && <Feather name="check" size={16} color={colors.primary} />}
          </Pressable>
        );
      })}
    </View>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  option: {
    flexBasis: '31%',
    flexGrow: 1,
    minHeight: sizes.listItem,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 10,
    borderRadius: radii.control,
    borderWidth: 1,
    borderColor: colors.outline,
  },
  optionOn: { borderWidth: 2, borderColor: colors.primary, paddingHorizontal: 9, backgroundColor: colors.chosen },
  dot: { width: 18, height: 18, borderRadius: 9 },
  name: { flex: 1, color: colors.onSurface },
  nameOn: { fontFamily: fonts.bodyBold },
}));
