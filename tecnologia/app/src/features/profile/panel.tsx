import { Feather } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Accordion } from '@/shared/ui/accordion';
import { Card } from '@/shared/ui/controls';
import { Button, RequiredNote } from '@/shared/ui/form';
import { FieldError, Hint } from '@/shared/ui/notices';
import { fonts, makeStyles, radii, space, useTheme } from '@/shared/ui/theme';

export type PanelRow = { readonly label: string; readonly value: string | null };

// A panel of «Mi perfil»: an outlined card with its title, its data as label and value, and «Editar», which
// opens the editor in the same place with «Guardar» and «Cancelar». While another panel is being edited,
// «Editar» is off: one panel at a time.
export function Panel({
  title,
  editing,
  locked,
  onEdit,
  onCancel,
  onSave,
  canSave,
  required,
  blocked,
  editor,
  accordion,
  children,
}: {
  title: string;
  editing?: boolean;
  locked?: boolean;
  onEdit?: () => void;
  onCancel?: () => void;
  onSave?: () => void;
  canSave?: boolean;
  required?: boolean; // «* Obligatorio» on top of the editor
  blocked?: boolean; // «Guardar» is off because something is missing: says so next to it
  editor?: ReactNode;
  // Folded with its summary (decision 18 of v1-resto-de-pantallas); open while it is being edited.
  accordion?: { summary: string; open: boolean; onToggle: () => void };
  children?: ReactNode;
}) {
  const styles = useStyles();
  const { type, colors } = useTheme();
  const editorBlock = (
    <View style={styles.editor}>
      {required && <RequiredNote />}
      {editor}
      {blocked && <FieldError>Revisa lo marcado arriba.</FieldError>}
      <View style={styles.actions}>
        <View style={styles.action}>
          <Button kind="secondary" title="Cancelar" onPress={onCancel ?? (() => {})} />
        </View>
        <View style={styles.action}>
          <Button title="Guardar" disabled={!canSave} onPress={onSave ?? (() => {})} />
        </View>
      </View>
    </View>
  );
  if (accordion) {
    return (
      <Accordion
        title={title}
        summary={accordion.summary}
        open={accordion.open || !!editing}
        onToggle={accordion.onToggle}
        disabled={locked || editing}
        disabledHint="Primero guarda o cancela el otro panel.">
        {editing ? (
          editorBlock
        ) : (
          <>
            {children}
            {onEdit && (
              // At the foot of the panel, on the right: a pill with a pencil, as wide as its text (Alina, 14-12).
              <View style={styles.editRow}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Editar ${title}`}
                  onPress={onEdit}
                  hitSlop={{ top: 4, bottom: 4 }}
                  style={({ pressed }) => [styles.editPill, pressed && styles.editPressed]}>
                  <Feather name="edit-2" size={16} color={colors.link} />
                  <Text style={styles.editText}>Editar</Text>
                </Pressable>
              </View>
            )}
          </>
        )}
      </Accordion>
    );
  }
  return (
    <Card accessibilityLabel={title}>
      <View style={styles.head}>
        <Text accessibilityRole="header" style={[type.sheetTitle, styles.title]}>
          {title}
        </Text>
        {onEdit && !editing && (
          <Button
            kind="text"
            edge="end"
            title="Editar"
            accessibilityLabel={`Editar ${title}`}
            accessibilityHint={locked ? 'Primero guarda o cancela el otro panel.' : undefined}
            disabled={locked}
            onPress={onEdit}
          />
        )}
      </View>
      {editing ? editorBlock : children}
    </Card>
  );
}

// A label and its value, or «Sin añadir». When both do not fit in a line, the value goes under the label.
// `help`: a line that explains the row, always under it (decision 22), never beside it.
export function Row({ label, value, bold, help }: { label: string; value: string | null; bold?: boolean; help?: string }) {
  const styles = useStyles();
  return (
    <View style={styles.row}>
      <View accessible accessibilityLabel={`${label}: ${value ?? 'Sin añadir'}`} style={styles.rowText}>
        <Text style={styles.label}>{label}</Text>
        {value === null ? <Empty /> : <Text style={[styles.value, bold && styles.bold]}>{value}</Text>}
      </View>
      {help ? <Hint>{help}</Hint> : null}
    </View>
  );
}

// «Sin añadir»: what is missing reads smaller and softer than a value, the same in every panel (Alina, 14-12).
export function Empty() {
  const styles = useStyles();
  return <Text style={styles.empty}>Sin añadir</Text>;
}

// A group's title inside a panel («Historia médica», «Especialista»).
export function Group({ title, children }: { title: string; children: ReactNode }) {
  const styles = useStyles();
  return (
    <View style={styles.group}>
      <Text accessibilityRole="header" style={styles.groupTitle}>
        {title}
      </Text>
      {children}
    </View>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, minHeight: 48 },
  title: { flex: 1 },
  editor: { gap: space.aboveField, paddingTop: 4 },
  actions: { flexDirection: 'row', gap: space.pill },
  editRow: { flexDirection: 'row', justifyContent: 'flex-end', borderTopWidth: 1, borderTopColor: colors.outlineVariant, paddingTop: 12, paddingBottom: 4 },
  editPill: { minHeight: 40, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, borderRadius: radii.pill, backgroundColor: colors.lavender },
  editPressed: { opacity: 0.8 },
  editText: { fontFamily: fonts.bodySemi, fontSize: 14, lineHeight: 20, color: colors.link },
  action: { flex: 1 },
  row: { justifyContent: 'center', gap: 4, minHeight: 48, borderTopWidth: 1, borderTopColor: colors.outlineVariant, paddingVertical: 8 },
  rowText: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', columnGap: 12, rowGap: 2 },
  label: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.onSurfaceVariant },
  value: { fontFamily: fonts.bodySemi, fontSize: 15, lineHeight: 21, color: colors.onSurface, flexShrink: 1, textAlign: 'right', maxWidth: '100%' },
  bold: { fontFamily: fonts.bodyBold },
  empty: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: colors.muted, textAlign: 'right' },
  group: { gap: 8, marginTop: 8 }, // with the title's own 8 below it, 16 to a field (space.aboveField)
  groupTitle: { fontFamily: fonts.bodyBold, fontSize: 12, lineHeight: 16, letterSpacing: 0.8, textTransform: 'uppercase', color: colors.onSurfaceVariant, paddingVertical: 8 },
}));
