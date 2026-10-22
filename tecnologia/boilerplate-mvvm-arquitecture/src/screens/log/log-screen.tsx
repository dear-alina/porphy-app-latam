import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { colors } from '@/components/theme';
import { useLogViewModel } from '@/hooks/use-log-view-model';
import { FieldRow } from './field-row';
import { SaveBar } from './save-bar';
import { WeekStrip } from './week-strip';

export function LogScreen({ date }: { date: string }) {
  const vm = useLogViewModel(date); // the only thing the screen knows

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <WeekStrip date={date} level={vm.level} />
      <Pressable accessibilityRole="button" onPress={vm.noSymptoms} style={styles.secondary}>
        <Text style={styles.secondaryText}>Sin síntomas</Text>
      </Pressable>
      {vm.canUndoNoSymptoms && (
        <Pressable accessibilityRole="button" onPress={vm.undoNoSymptoms}>
          <Text style={styles.link}>Deshacer</Text>
        </Pressable>
      )}
      {vm.layout.fields.map((f) => (
        <FieldRow key={f.code} field={f} value={vm.draft.values[f.code]} onChange={(v) => vm.setValue(f.code, v)} />
      ))}
      <SaveBar state={vm.state} pendingUpload={vm.pendingUpload} onSave={vm.save} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16 },
  secondary: { borderWidth: 1, borderColor: colors.primary, borderRadius: 24, paddingVertical: 10, alignItems: 'center', marginVertical: 8 },
  secondaryText: { color: colors.primary, fontWeight: '600' },
  link: { color: colors.primary, textDecorationLine: 'underline', paddingVertical: 4 },
});
