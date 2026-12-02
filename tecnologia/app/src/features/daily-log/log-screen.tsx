import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { colors } from '@/shared/ui/theme';
import { FieldRow } from './field-row';
import { SaveBar } from './save-bar';
import { useDailyLog } from './use-daily-log';
import { WeekStrip } from './week-strip';

export function LogScreen({ date }: { date: string }) {
  const vm = useDailyLog(date); // the only logic the screen knows

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <WeekStrip date={date} level={vm.level} />
      {vm.loadFailed && <Text style={styles.notice}>No se pudo leer el día guardado. Lo que escribas se guarda igual.</Text>}
      <Pressable accessibilityRole="button" onPress={vm.noSymptoms} style={styles.secondary}>
        <Text style={styles.secondaryText}>Sin síntomas</Text>
      </Pressable>
      {vm.canUndoNoSymptoms && (
        <Pressable accessibilityRole="button" onPress={vm.undoNoSymptoms}>
          <Text style={styles.link}>Deshacer</Text>
        </Pressable>
      )}
      {vm.layout.fields.map((f) => (
        <FieldRow key={f.code} field={f} value={vm.day.values[f.code]} onChange={(v) => vm.setValue(f.code, v)} />
      ))}
      <SaveBar status={vm.status} onSave={vm.save} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16 },
  notice: { color: colors.muted, paddingVertical: 4 },
  secondary: { borderWidth: 1, borderColor: colors.primary, borderRadius: 24, paddingVertical: 10, alignItems: 'center', marginVertical: 8 },
  secondaryText: { color: colors.primary, fontWeight: '600' },
  link: { color: colors.primary, textDecorationLine: 'underline', paddingVertical: 4 },
});
