import { Feather } from '@expo/vector-icons';
import { useImperativeHandle, useMemo, useState, type RefObject } from 'react';
import { FlatList, Modal, Pressable, Text, TextInput, View } from 'react-native';
import { useSurfaceColor } from './surface';
import { fonts, makeStyles, radii, sizes, useTheme } from './theme';
import { FIELD_RULES } from '@/shared/domain/limits';

// Lets a screen open the list itself, e.g. when «Falta: …» points at this field.
export type SelectFieldHandle = { open: () => void };

export type SelectOption = { readonly code: string; readonly name: string; readonly group?: string };

// Search ignores case and accents: «cusco» finds «Cusco», «junin» finds «Junín».
export function normalizeSearch(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

type Row = { kind: 'header'; key: string; title: string } | { kind: 'option'; key: string; option: SelectOption };

// A long list (types, departments, districts) in a modal with search and 48 dp rows. The field looks like
// the outlined text field: the label inside, and on the border once there is a value.
export function SelectField({
  label,
  options,
  value,
  onChange,
  placeholder = 'Elegir',
  disabled,
  controlRef,
  required,
  optional,
  raised,
  supporting,
}: {
  label: string;
  options: readonly SelectOption[];
  value: string | null;
  onChange: (code: string) => void;
  placeholder?: string;
  disabled?: boolean;
  controlRef?: RefObject<SelectFieldHandle | null>;
  required?: boolean;
  optional?: boolean; // «(opcional)» beside the label, smaller and muted (decision 27)
  raised?: boolean; // the label always on the border, so a short field keeps it whole («Mes (opcional)»)
  supporting?: string; // a line of help under the field
}) {
  const styles = useStyles();
  const { colors } = useTheme();
  const notch = useSurfaceColor();
  const [open, setOpen] = useState(false);
  useImperativeHandle(controlRef, () => ({ open: () => !disabled && setOpen(true) }), [disabled]);
  const [query, setQuery] = useState('');
  const selected = options.find((o) => o.code === value);

  const rows = useMemo<Row[]>(() => {
    const q = normalizeSearch(query);
    const shown = q ? options.filter((o) => normalizeSearch(o.name).includes(q)) : options;
    const out: Row[] = [];
    let group: string | undefined;
    for (const o of shown) {
      if (o.group && o.group !== group) out.push({ kind: 'header', key: `h-${o.group}`, title: o.group });
      group = o.group;
      out.push({ kind: 'option', key: o.code, option: o });
    }
    return out;
  }, [options, query]);

  const close = () => {
    setOpen(false);
    setQuery('');
  };

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${optional ? `${label}, opcional` : label}: ${selected?.name ?? placeholder}`}
        accessibilityState={{ disabled: !!disabled }}
        disabled={disabled}
        onPress={() => setOpen(true)}
        style={[styles.field, disabled && styles.disabled]}>
        {(selected || raised) && (
          <Text numberOfLines={1} style={[styles.label, { backgroundColor: notch }]}>
            {label}
            {required && <Text style={styles.required}> *</Text>}
            {optional && <Text style={styles.optional}> (opcional)</Text>}
          </Text>
        )}
        <Text numberOfLines={1} style={selected ? styles.value : styles.placeholder}>
          {selected?.name ?? (raised ? placeholder : label)}
          {!selected && !raised && required && <Text style={styles.required}> *</Text>}
          {!selected && !raised && optional && <Text style={styles.optional}> (opcional)</Text>}
        </Text>
        <Feather name="chevron-down" size={20} color={colors.onSurfaceVariant} />
      </Pressable>
      {supporting ? <Text style={styles.supporting}>{supporting}</Text> : null}
      <Modal visible={open} animationType="slide" onRequestClose={close}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text accessibilityRole="header" style={styles.title}>
              {label}
            </Text>
            <Pressable accessibilityRole="button" onPress={close} style={styles.close}>
              <Text style={styles.closeText}>Cerrar</Text>
            </Pressable>
          </View>
          {options.length > 8 && (
            <TextInput accessibilityLabel={`Buscar ${label.toLowerCase()}`} placeholder="Buscar" placeholderTextColor={colors.muted} value={query} onChangeText={(t) => setQuery(FIELD_RULES.word.clean(t))} maxLength={FIELD_RULES.word.max} style={styles.search} autoCorrect={false} />
          )}
          <FlatList
            data={rows}
            keyExtractor={(r) => r.key}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item }) =>
              item.kind === 'header' ? (
                <Text style={styles.group}>{item.title}</Text>
              ) : (
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected: item.option.code === value }}
                  onPress={() => {
                    onChange(item.option.code);
                    close();
                  }}
                  style={styles.row}>
                  <Text style={[styles.rowText, item.option.code === value && styles.rowOn]}>{item.option.name}</Text>
                  {item.option.code === value && <Feather name="check" size={18} color={colors.primary} />}
                </Pressable>
              )
            }
            ListEmptyComponent={<Text style={styles.empty}>Sin resultados</Text>}
          />
        </View>
      </Modal>
    </>
  );
}

const useStyles = makeStyles(({ colors, type }) => ({
  field: { minHeight: sizes.field, borderWidth: 1, borderColor: colors.outline, borderRadius: radii.control, paddingLeft: 16, paddingRight: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  disabled: { opacity: 0.5 },
  label: { position: 'absolute', left: 12, top: -9, paddingHorizontal: 4, fontFamily: fonts.body, fontSize: 12, lineHeight: 16, color: colors.onSurfaceVariant },
  required: { color: colors.primary },
  optional: { fontFamily: fonts.body, fontSize: 11, color: colors.onSurfaceVariant },
  supporting: { fontFamily: fonts.body, fontSize: 12, lineHeight: 16, color: colors.onSurfaceVariant, paddingHorizontal: 16, marginTop: 4 },
  value: { ...type.body, fontSize: 16, color: colors.onSurface, flex: 1 },
  placeholder: { ...type.body, fontSize: 16, color: colors.onSurfaceVariant, flex: 1 },
  sheet: { flex: 1, backgroundColor: colors.surface, paddingTop: 48 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: sizes.screenPadding },
  title: { ...type.sheetTitle, flex: 1 },
  close: { minHeight: sizes.touch, justifyContent: 'center', paddingHorizontal: 8 },
  closeText: { fontFamily: fonts.bodySemi, fontSize: 14, color: colors.link },
  search: { marginHorizontal: sizes.screenPadding, marginVertical: 12, minHeight: sizes.field, borderWidth: 1, borderColor: colors.outline, borderRadius: radii.control, paddingHorizontal: 12, fontFamily: fonts.body, fontSize: 14, color: colors.text },
  group: { ...type.section, paddingHorizontal: sizes.screenPadding, paddingTop: 16, paddingBottom: 4 },
  row: { minHeight: sizes.touch, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: sizes.screenPadding, borderBottomWidth: 1, borderBottomColor: colors.line },
  rowText: { ...type.body, flex: 1 },
  rowOn: { fontFamily: fonts.bodySemi, color: colors.primary },
  empty: { ...type.body, color: colors.muted, padding: sizes.screenPadding },
}));
