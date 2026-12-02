import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '@/shared/ui/theme';
import type { DailyLogViewModel } from './use-daily-log';

type Status = DailyLogViewModel['status'];

// Each state in words, never only with colour (RNF-19).
const STATUS_TEXT: Record<Status, string> = {
  empty: 'Sin registrar',
  unsaved: 'Sin guardar',
  'saved-on-phone': 'Guardado en el teléfono · se subirá al volver la conexión',
  uploaded: 'Subido',
  rejected: 'No aceptado por el servidor',
};

export function SaveBar({ status, onSave }: { status: Status; onSave: () => void }) {
  const enabled = status === 'unsaved' || status === 'rejected';
  return (
    <View style={styles.bar}>
      <Text style={styles.status}>{STATUS_TEXT[status]}</Text>
      <Pressable accessibilityRole="button" onPress={onSave} disabled={!enabled} style={[styles.button, !enabled && styles.disabled]}>
        <Text style={styles.buttonText}>{status === 'rejected' ? 'Volver a intentar' : 'Guardar'}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { paddingVertical: 16, gap: 8 },
  status: { color: colors.muted },
  button: { backgroundColor: colors.primary, borderRadius: 24, paddingVertical: 12, alignItems: 'center' },
  disabled: { opacity: 0.4 },
  buttonText: { color: colors.onPrimary, fontWeight: '600', fontSize: 16 },
});
