import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '@/components/theme';
import type { LogViewModel } from '@/hooks/use-log-view-model';

const STATE_TEXT: Record<LogViewModel['state'], string> = { empty: 'Sin registrar', unsaved: 'Cambios sin guardar', saved: 'Guardado' };

type Props = { state: LogViewModel['state']; pendingUpload: boolean; onSave: () => void };

export function SaveBar({ state, pendingUpload, onSave }: Props) {
  return (
    <View style={styles.bar}>
      <Text style={styles.status}>
        {STATE_TEXT[state]}
        {state === 'saved' && pendingUpload ? ' · se subirá al volver la conexión' : ''}
      </Text>
      <Pressable
        accessibilityRole="button"
        onPress={onSave}
        disabled={state !== 'unsaved'}
        style={[styles.button, state !== 'unsaved' && styles.disabled]}>
        <Text style={styles.buttonText}>Guardar</Text>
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
