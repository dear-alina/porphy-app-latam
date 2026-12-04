import { StyleSheet, Text, View } from 'react-native';
import { Button } from '@/shared/ui/form';
import { type } from '@/shared/ui/theme';
import type { DailyLogViewModel } from './use-daily-log';

type Status = DailyLogViewModel['status'];

// Each state in words, never only with colour (RNF-19). Without the copy in the cloud it never
// mentions uploading (EQ-02).
const STATUS_TEXT: Record<Status, string> = {
  empty: 'Sin registrar',
  unsaved: 'Sin guardar',
  'phone-only': 'Guardado en el celular',
  'saved-on-phone': 'Guardado en el celular · se sube con conexión',
  uploaded: 'Subido',
  rejected: 'No se pudo subir',
};

export function SaveBar({ status, onSave }: { status: Status; onSave: () => void }) {
  const enabled = status === 'unsaved' || status === 'rejected';
  return (
    <View style={styles.bar}>
      <Text style={type.hint}>{STATUS_TEXT[status]}</Text>
      <Button title={status === 'rejected' ? 'Intentar otra vez' : 'Guardar'} onPress={onSave} disabled={!enabled} />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { paddingVertical: 16, gap: 8 },
});
