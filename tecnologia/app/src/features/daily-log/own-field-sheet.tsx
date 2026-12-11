import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { BottomSheet, SheetButton } from '@/shared/ui/bottom-sheet';
import { TextField } from '@/shared/ui/form';
import { fonts, makeStyles, radii } from '@/shared/ui/theme';
import { ScaleBar, UrinePicker, YesNo } from './log-fields';
import type { FieldValue, OwnField } from './use-log-screen';

const HOW: Record<OwnField['kind'], string> = {
  scale: 'Se anota del 0 al 10',
  'yes-no': 'Se anota con sí o no',
  urine: 'Se anota con un color',
  pick: 'Se anota con una opción',
  minutes: 'Se anota en minutos',
};

// The sheet of one of her own fields: rename, its history (RF-18), take it out of the daily log, or delete
// it with everything logged, after a confirmation. Mounted again for each field (its key).
export function OwnFieldSheet({
  field,
  history,
  dayTitle,
  value,
  note,
  onChange,
  onNote,
  onRename,
  onArchive,
  onDelete,
  onClose,
}: {
  field: OwnField | null;
  history: readonly { key: string; text: string }[];
  dayTitle: string; // «Hoy», «Ayer» or «2 dic»: the day the control and the note belong to
  value: FieldValue | undefined;
  note: string;
  onChange: (value: FieldValue | null) => void;
  onNote: (note: string) => void;
  onRename: (field: OwnField, label: string) => void;
  onArchive: (field: OwnField) => void;
  onDelete: (field: OwnField) => void;
  onClose: () => void;
}) {
  const styles = useStyles();
  const [renaming, setRenaming] = useState(false);
  const [name, setName] = useState('');
  const [confirming, setConfirming] = useState(false);
  if (!field) return <BottomSheet visible={false} onClose={onClose}>{null}</BottomSheet>;

  const canSave = name.trim() !== '' && name.trim() !== field.label;
  return (
    <BottomSheet visible onClose={onClose} footer={<SheetButton title="Cerrar" kind="secondary" onPress={onClose} />}>
      {renaming ? (
        <View style={styles.renameRow}>
          <View style={styles.renameField}>
            <TextField label="Nombre del síntoma" kind="shortName" value={name} onChangeText={setName} autoFocus />
          </View>
          <View style={styles.renameButtons}>
            <SheetButton title="Cancelar" kind="secondary" onPress={() => setRenaming(false)} />
            <SheetButton
              title="Guardar"
              disabled={!canSave}
              onPress={() => {
                onRename(field, name);
                setRenaming(false);
              }}
            />
          </View>
        </View>
      ) : (
        <View style={styles.head}>
          <Text accessibilityRole="header" style={styles.title}>
            {field.label}
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setName(field.label);
              setRenaming(true);
            }}
            style={styles.link}
          >
            <Text style={styles.linkText}>Cambiar nombre</Text>
          </Pressable>
        </View>
      )}
      <Text style={styles.sub}>{HOW[field.kind]}. Para anotarlo de otra forma, añade uno nuevo.</Text>

      <Text style={styles.subQ}>{dayTitle}</Text>
      {field.kind === 'scale' && <ScaleBar label={field.label} value={value} onChange={onChange} />}
      {field.kind === 'yes-no' && (
        <View style={styles.yesNo}>
          <YesNo label={field.label} value={value} onChange={onChange} />
        </View>
      )}
      {field.kind === 'urine' && <UrinePicker label={field.label} value={value} onChange={onChange} />}
      <TextField label={`Nota de ${dayTitle === 'Hoy' ? 'hoy' : 'ese día'}`}
        optional
        kind="note"
        placeholder="Empezó después del almuerzo" value={note} onChangeText={onNote} multiline />

      <Text style={styles.subQ}>Historial</Text>
      {history.length === 0 ? (
        <Text style={styles.empty}>Todavía no lo anotaste.</Text>
      ) : (
        <View style={styles.history}>
          {history.map((h) => (
            <Text key={h.key} style={styles.historyRow}>
              {h.text}
            </Text>
          ))}
        </View>
      )}

      <View style={styles.actions}>
        <SheetButton title="Quitar del registro diario" kind="secondary" onPress={() => onArchive(field)} />
      </View>
      <Text style={styles.warn}>Lo que anotaste se queda en el historial.</Text>
      {confirming ? (
        <View style={styles.confirm}>
          <Text style={styles.confirmText}>Se borra {field.label} y todo lo que anotaste. No se puede deshacer.</Text>
          <View style={styles.confirmRow}>
            <SheetButton title="Dejarlo" kind="secondary" onPress={() => setConfirming(false)} />
            <SheetButton title="Borrar" kind="danger" onPress={() => onDelete(field)} />
          </View>
        </View>
      ) : (
        <Pressable accessibilityRole="button" onPress={() => setConfirming(true)} style={styles.danger}>
          <Text style={styles.dangerText}>Borrar con todo su historial</Text>
        </Pressable>
      )}
    </BottomSheet>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  head: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { flex: 1, fontFamily: fonts.display, fontSize: 18, lineHeight: 23, color: colors.title },
  link: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 8 },
  linkText: { fontFamily: fonts.bodySemi, fontSize: 14, color: colors.link },
  renameRow: { gap: 8 },
  renameField: {},
  renameButtons: { flexDirection: 'row', gap: 8 },
  sub: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: colors.muted },
  subQ: { fontFamily: fonts.bodyBold, fontSize: 13, lineHeight: 18, color: colors.text2, marginTop: 4 },
  empty: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.muted },
  history: { gap: 6 },
  historyRow: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.text },
  actions: { flexDirection: 'row', marginTop: 8 },
  yesNo: { alignItems: 'flex-start' },
  warn: { fontFamily: fonts.body, fontSize: 12, lineHeight: 16, color: colors.muted, textAlign: 'center' },
  danger: { minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  dangerText: { fontFamily: fonts.bodySemi, fontSize: 14, color: colors.crimson },
  confirm: { backgroundColor: colors.dangerSoft, borderRadius: radii.control, padding: 12, gap: 10 },
  confirmText: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: colors.crimson },
  confirmRow: { flexDirection: 'row', gap: 8 },
}));
