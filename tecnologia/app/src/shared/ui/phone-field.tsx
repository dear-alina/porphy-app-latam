import { Feather } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { groupDigits, typedDigits, type PhoneCountry } from '@/shared/domain/phone';
import { BottomSheet } from './bottom-sheet';
import { TextField } from './form';
import { fonts, makeStyles, sizes, useTheme } from './theme';

// A phone with its country code inside the field, with its flag (decision 18 of v1-perfil-y-cuenta).
// Tapping the code opens «Código de país». The field takes at most the digits of that country and groups them
// as they are said. Too few digits are said once she leaves the field, not while she is still typing; an empty
// required phone is said at once.
export function PhoneField({
  label,
  required,
  country,
  digits,
  countries,
  onChangeCountry,
  onChangeDigits,
  error,
}: {
  label: string;
  required?: boolean;
  country: PhoneCountry;
  digits: string;
  countries: readonly PhoneCountry[];
  onChangeCountry: (c: PhoneCountry) => void;
  onChangeDigits: (digits: string) => void;
  error?: string | null;
}) {
  const styles = useStyles();
  const { colors } = useTheme();
  const [choosing, setChoosing] = useState(false);
  const [left, setLeft] = useState(false);
  const code = (
    <Pressable accessibilityRole="button" accessibilityLabel={`Código de país: ${country.name}, +${country.dial}`} onPress={() => setChoosing(true)} style={styles.code}>
      <Text style={styles.flag}>{country.flag}</Text>
      <Text style={styles.dial}>+{country.dial}</Text>
      <Feather name="chevron-down" size={16} color={colors.onSurfaceVariant} />
    </Pressable>
  );
  return (
    <>
      <TextField
        label={label}
        required={required}
        leading={code}
        value={groupDigits(digits)}
        onChangeText={(t) => onChangeDigits(typedDigits(t, country))}
        keyboardType="phone-pad"
        autoComplete="tel"
        onBlur={() => setLeft(true)}
        error={left || !digits ? error : null}
      />
      <BottomSheet visible={choosing} onClose={() => setChoosing(false)} title="Código de país">
        <View accessibilityRole="radiogroup" accessibilityLabel="Código de país">
          {countries.map((c, i) => {
            const on = c.iso === country.iso;
            return (
              <View key={c.iso}>
                <Pressable
                  accessibilityRole="radio"
                  accessibilityLabel={`${c.name}, +${c.dial}`}
                  accessibilityState={{ selected: on, checked: on }}
                  onPress={() => {
                    onChangeCountry(c);
                    setChoosing(false);
                  }}
                  style={styles.option}>
                  <View style={[styles.radio, on && styles.radioOn]}>{on && <View style={styles.radioDot} />}</View>
                  <Text style={styles.flag}>{c.flag}</Text>
                  <Text style={styles.name}>{c.name}</Text>
                  <Text style={styles.optionDial}>+{c.dial}</Text>
                </Pressable>
                {i === 0 && <View style={styles.divider} />}
              </View>
            );
          })}
        </View>
      </BottomSheet>
    </>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  code: { minHeight: sizes.touch, flexDirection: 'row', alignItems: 'center', gap: 4, marginLeft: -6, paddingLeft: 6, paddingRight: 8, borderRightWidth: 1, borderRightColor: colors.outlineVariant },
  flag: { fontSize: 18, lineHeight: 22 },
  dial: { fontFamily: fonts.bodySemi, fontSize: 15, color: colors.onSurface },
  option: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 12 },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: colors.outline, alignItems: 'center', justifyContent: 'center' },
  radioOn: { borderColor: colors.primary },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primary },
  name: { flex: 1, fontFamily: fonts.body, fontSize: 15, color: colors.onSurface },
  optionDial: { fontFamily: fonts.bodySemi, fontSize: 15, color: colors.onSurfaceVariant },
  divider: { height: 1, backgroundColor: colors.outlineVariant, marginVertical: 4 },
}));
