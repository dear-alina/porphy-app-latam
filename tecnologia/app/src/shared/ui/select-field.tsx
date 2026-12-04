import { Feather } from '@expo/vector-icons';
import { useImperativeHandle, useMemo, useState, type RefObject } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, fonts, radii, sizes, type } from './theme';

// Lets a screen open the list itself, e.g. when «Falta: …» points at this field.
export type SelectFieldHandle = { open: () => void };

export type SelectOption = { readonly code: string; readonly name: string; readonly group?: string };

// Search ignores case and accents: «cusco» finds «Cusco», «junin» finds «Junín».
export function normalizeSearch(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

type Row = { kind: 'header'; key: string; title: string } | { kind: 'option'; key: string; option: SelectOption };

// A long list (types, departments, districts) in a modal with search and 48 px rows. The field looks
// like the other inputs of the prototype.
export function SelectField({
  label,
  options,
  value,
  onChange,
  placeholder = 'Elegir',
  disabled,
  controlRef,
}: {
  label: string;
  options: readonly SelectOption[];
  value: string | null;
  onChange: (code: string) => void;
  placeholder?: string;
  disabled?: boolean;
  controlRef?: RefObject<SelectFieldHandle | null>;
}) {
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
        accessibilityLabel={`${label}: ${selected?.name ?? placeholder}`}
        accessibilityState={{ disabled: !!disabled }}
        disabled={disabled}
        onPress={() => setOpen(true)}
        style={[styles.field, disabled && styles.disabled]}>
        <Text style={selected ? styles.value : styles.placeholder}>{selected?.name ?? placeholder}</Text>
        <Feather name="chevron-down" size={18} color={colors.muted} />
      </Pressable>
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
            <TextInput accessibilityLabel={`Buscar ${label.toLowerCase()}`} placeholder="Buscar" placeholderTextColor={colors.muted} value={query} onChangeText={setQuery} style={styles.search} autoCorrect={false} />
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

const styles = StyleSheet.create({
  field: { minHeight: sizes.field, borderWidth: 1, borderColor: colors.border, borderRadius: radii.control, paddingHorizontal: 12, backgroundColor: colors.surface, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  disabled: { backgroundColor: 'rgba(0,0,0,0.04)' },
  value: { ...type.body, flex: 1 },
  placeholder: { ...type.body, color: colors.muted, flex: 1 },
  sheet: { flex: 1, backgroundColor: colors.surface, paddingTop: 48 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: sizes.screenPadding },
  title: { ...type.sheetTitle, flex: 1 },
  close: { minHeight: sizes.button, justifyContent: 'center', paddingHorizontal: 8 },
  closeText: { fontFamily: fonts.bodySemi, fontSize: 14, color: colors.link },
  search: { marginHorizontal: sizes.screenPadding, marginVertical: 12, minHeight: sizes.field, borderWidth: 1, borderColor: colors.border, borderRadius: radii.control, paddingHorizontal: 12, fontFamily: fonts.body, fontSize: 14, color: colors.text },
  group: { ...type.section, paddingHorizontal: sizes.screenPadding, paddingTop: 16, paddingBottom: 4 },
  row: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: sizes.screenPadding, borderBottomWidth: 1, borderBottomColor: colors.line },
  rowText: { ...type.body, flex: 1 },
  rowOn: { fontFamily: fonts.bodySemi, color: colors.primary },
  empty: { ...type.body, color: colors.muted, padding: sizes.screenPadding },
});
