import { Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { colors } from '@/shared/ui/theme';
import type { DailyLogViewModel as LogViewModel } from './use-daily-log';

type Field = LogViewModel['layout']['fields'][number];
type Value = LogViewModel['day']['values'][string];
type Props = { field: Field; value: Value | undefined; onChange: (v: Value | null) => void };

const SCALE = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export function FieldRow({ field, value, onChange }: Props) {
  return (
    <View style={styles.box}>
      <Text style={styles.label}>{field.label}</Text>
      {field.kind === 'scale' && (
        <View style={styles.scale}>
          {SCALE.map((n) => (
            <Pressable
              key={n}
              accessibilityRole="button"
              accessibilityLabel={`${field.label} ${n}`}
              onPress={() => onChange(value === n ? null : n)}
              style={[styles.step, value === n && styles.stepOn]}>
              <Text style={value === n ? styles.stepTextOn : styles.stepText}>{n}</Text>
            </Pressable>
          ))}
        </View>
      )}
      {field.kind === 'yes-no' && <Switch accessibilityLabel={field.label} value={value === true} onValueChange={(v) => onChange(v)} />}
      {field.kind === 'text' && (
        <TextInput
          accessibilityLabel={field.label}
          style={styles.input}
          value={typeof value === 'string' ? value : ''}
          onChangeText={(t) => onChange(t === '' ? null : t)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { paddingVertical: 12, gap: 8 },
  label: { fontSize: 16, fontWeight: '600', color: colors.text },
  scale: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  step: { minWidth: 36, minHeight: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border },
  stepOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  stepText: { color: colors.text },
  stepTextOn: { color: colors.onPrimary },
  input: { borderWidth: 1, borderColor: colors.border, borderRadius: 8, padding: 10, color: colors.text },
});
