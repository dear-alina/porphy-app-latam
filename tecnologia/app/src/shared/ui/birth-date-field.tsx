import { Feather } from '@expo/vector-icons';
import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import type { RefObject } from 'react';
import { Platform } from 'react-native';
import { useServices } from '@/platform/use-services';
import { TextField, type TextFieldRef } from './form';
import { useTheme } from './theme';

// DD/MM/AAAA ↔ Date at local noon (noon, so no time zone moves the day).
function toDate(typed: string): Date | null {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(typed);
  if (!match) return null;
  return new Date(Number(match[3]), Number(match[2]) - 1, Number(match[1]), 12);
}
export function formatDayMonthYear(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`;
}

// Where the picker opens when there is no date yet: 30 years back, so the keyboard mode is one edit away.
const startDate = (today: Date) => new Date(today.getFullYear() - 30, 0, 1, 12);

// The birth date, the same in onboarding and in «Sobre mí» (decision 13): on Android, the Material 3 date
// picker opening in keyboard mode, so nobody scrolls through decades, with today as the latest date. In Expo
// Go, on the web and in tests there is no native picker: the same field takes the date typed as DD/MM/AAAA.
export function BirthDateField({
  label = 'Fecha de nacimiento',
  value,
  onChange,
  required,
  error,
  inputRef,
  today = new Date(),
}: {
  label?: string;
  value: string;
  onChange: (typed: string) => void;
  required?: boolean;
  error?: string | null;
  inputRef?: RefObject<TextFieldRef | null>;
  today?: Date;
}) {
  const { mode } = useServices();
  const { colors } = useTheme();
  const hasPicker = mode === 'native' && Platform.OS === 'android';

  if (!hasPicker) {
    return (
      <TextField
        inputRef={inputRef}
        label={label}
        required={required}
        error={error}
        value={value}
        onChangeText={onChange}
        placeholder="DD/MM/AAAA"
        keyboardType="number-pad"
        autoComplete="birthdate-full"
        maxLength={10}
      />
    );
  }

  const open = () =>
    DateTimePickerAndroid.open({
      value: toDate(value) ?? startDate(today),
      mode: 'date',
      design: 'material',
      initialInputMode: 'keyboard',
      title: label,
      maximumDate: today,
      onChange: (event, date) => {
        if (event.type === 'set' && date) onChange(formatDayMonthYear(date));
      },
    });

  return (
    <TextField
      label={label}
      required={required}
      error={error}
      value={value}
      placeholder="DD/MM/AAAA"
      onPressField={open}
      trailing={<Feather name="calendar" size={20} color={colors.onSurfaceVariant} />}
    />
  );
}
