import { useRef, type RefObject } from 'react';
import { Text, View } from 'react-native';
import { birthDateError, birthDateWords, joinBirthDate, parseBirthDate, splitBirthDate, type BirthDateParts } from '@/shared/domain/birth-date';
import { toLocalDate } from '@/shared/domain/date-label';
import { Question, TextField, type TextFieldRef } from './form';
import { fonts, makeStyles, space, useTheme } from './theme';

// The birth date, the same in onboarding and in «Sobre mí» (decision 17 of v1-resto-de-pantallas): three number
// boxes, «Día», «Mes» and «Año», with no dialog. Filling the day moves to the month, and the month to the year;
// deleting in an empty box goes back. Below, the date in words with the Spanish months. Colors come from the
// theme, as in every field, so it reads the same in light and dark.
export function BirthDateField({
  label = 'Fecha de nacimiento',
  value,
  onChange,
  required,
  error,
  inputRef,
  today = new Date(),
  future,
}: {
  label?: string;
  value: string;
  onChange: (typed: string) => void;
  required?: boolean;
  // A rule from outside the date itself (the minimum age); a date that does not exist is said here.
  error?: string | null;
  inputRef?: RefObject<TextFieldRef | null>;
  today?: Date;
  future?: boolean; // a date still to come is fine too (the end of a treatment)
}) {
  const styles = useStyles();
  const { type } = useTheme();
  const ownDay = useRef<TextFieldRef>(null);
  const dayRef = inputRef ?? ownDay;
  const monthRef = useRef<TextFieldRef>(null);
  const yearRef = useRef<TextFieldRef>(null);
  const parts = splitBirthDate(value);
  const todayIso = future ? '9999-12-31' : toLocalDate(today);
  const iso = parseBirthDate(value, todayIso);
  const shown = error ?? birthDateError(value, todayIso);

  const set = (patch: Partial<BirthDateParts>) => onChange(joinBirthDate({ ...parts, ...patch }));
  // Deleting in an empty box goes back to the one before.
  const isBack = (e: { nativeEvent: { key: string } }, current: string) => e.nativeEvent.key === 'Backspace' && current === '';

  return (
    <View style={styles.wrap}>
      <Question required={required}>{label}</Question>
      <View style={styles.boxes}>
        <View style={styles.row}>
          <View style={styles.short}>
            <TextField
              inputRef={dayRef}
              label="Día"
              accessibilityLabel={`${label}: día`}
              value={parts.day}
              keyboardType="number-pad"
              maxLength={2}
              error={shown}
              showErrorText={false}
              onChangeText={(t) => {
                const day = t.replace(/\D/g, '');
                set({ day });
                if (day.length === 2) monthRef.current?.focus();
              }}
            />
          </View>
          <View style={styles.short}>
            <TextField
              inputRef={monthRef}
              label="Mes"
              accessibilityLabel={`${label}: mes`}
              value={parts.month}
              keyboardType="number-pad"
              maxLength={2}
              error={shown}
              showErrorText={false}
              onKeyPress={(e) => isBack(e, parts.month) && dayRef.current?.focus()}
              onChangeText={(t) => {
                const month = t.replace(/\D/g, '');
                set({ month });
                if (month.length === 2) yearRef.current?.focus();
              }}
            />
          </View>
          <View style={styles.long}>
            <TextField
              inputRef={yearRef}
              label="Año"
              accessibilityLabel={`${label}: año`}
              value={parts.year}
              keyboardType="number-pad"
              maxLength={4}
              error={shown}
              showErrorText={false}
              onKeyPress={(e) => isBack(e, parts.year) && monthRef.current?.focus()}
              onChangeText={(t) => set({ year: t.replace(/\D/g, '') })}
            />
          </View>
        </View>
        {shown ? (
          <Text accessibilityLiveRegion="polite" style={styles.error}>
            {shown}
          </Text>
        ) : iso ? (
          <Text style={[type.hint, styles.words]}>{birthDateWords(iso)}</Text>
        ) : null}
      </View>
    </View>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  wrap: { gap: space.aboveField },
  boxes: { gap: space.error },
  row: { flexDirection: 'row', gap: space.field },
  short: { flex: 2 },
  long: { flex: 3 },
  words: { paddingHorizontal: 16 },
  error: { fontFamily: fonts.bodySemi, fontSize: 12, lineHeight: 16, color: colors.onSurface, paddingHorizontal: 16 },
}));

// The same three boxes for any other date («Empecé el», «Dejé el»).
export { BirthDateField as DateField };
