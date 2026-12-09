import { Feather } from '@expo/vector-icons';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/shared/ui/form';
import { Toast } from '@/shared/ui/toast';
import { colors, fonts, radii, shadow, sizes, type } from '@/shared/ui/theme';
import { useProfileScreen } from './use-profile-screen';

export function ProfileScreen() {
  const vm = useProfileScreen();
  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text accessibilityRole="header" style={type.screenTitle}>
          Perfil
        </Text>
        {vm.name && (
          <View style={styles.card}>
            <Text style={type.section}>Nombre</Text>
            <Text style={styles.value}>{vm.name}</Text>
          </View>
        )}
        {vm.type && (
          <View style={[styles.card, styles.typeCard]}>
            <Text style={type.section}>Tu tipo de porfiria</Text>
            <View style={styles.typeRow}>
              <Text style={[styles.value, styles.typeText]}>{vm.type}</Text>
              <Button title="Cambiar" kind="secondary" onPress={vm.openSheet} />
            </View>
          </View>
        )}
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: vm.signingOut }}
          disabled={vm.signingOut}
          onPress={vm.signOut}
          style={({ pressed }) => [styles.signOut, pressed && styles.pressed]}
        >
          <Text style={[type.button, styles.signOutText]}>Cerrar sesión</Text>
        </Pressable>
      </ScrollView>

      <Modal visible={vm.sheetOpen} transparent animationType="slide" onRequestClose={vm.closeSheet}>
        <View style={styles.backdrop}>
          <View accessibilityViewIsModal style={styles.sheet}>
            <View style={styles.sheetHeader}>
              <Text accessibilityRole="header" style={type.sheetTitle}>
                Cambiar tu tipo
              </Text>
              <Text style={styles.warning}>Cambiar el tipo cambia lo que ves en el Registro y en la Luz del día.</Text>
            </View>
            <ScrollView contentContainerStyle={styles.list}>
              {vm.groups.map((g) => (
                <View key={g.title} accessibilityRole="radiogroup" accessibilityLabel={g.title} style={styles.group}>
                  <Text style={type.section}>{g.title}</Text>
                  <View style={styles.chips}>
                    {g.items.map((o) => (
                      <Pressable
                        key={o.code}
                        accessibilityRole="radio"
                        accessibilityLabel={o.label}
                        accessibilityState={{ selected: o.on }}
                        hitSlop={8}
                        onPress={() => vm.pick(o.code)}
                        style={[styles.chip, o.on && styles.chipOn]}
                      >
                        {o.on && <Feather name="check" size={18} color={colors.primary} />}
                        <Text style={[styles.chipText, o.on && styles.chipTextOn]}>{o.short}</Text>
                      </Pressable>
                    ))}
                  </View>
                </View>
              ))}
              {vm.pickedLabel && <Text style={styles.picked}>{vm.pickedLabel}</Text>}
              <View accessibilityRole="radiogroup" accessibilityLabel="¿Qué hacemos con lo que ya anotaste?" style={styles.group}>
                <Text style={styles.question}>¿Qué hacemos con lo que ya anotaste?</Text>
                {vm.records.map((r) => (
                  <Pressable
                    key={r.code}
                    accessibilityRole="radio"
                    accessibilityLabel={r.title}
                    accessibilityHint={r.help}
                    accessibilityState={{ selected: r.on }}
                    onPress={() => vm.pickRecords(r.code)}
                    style={[styles.option, styles.record, r.on && styles.optionOn]}
                  >
                    <View style={[styles.radio, r.on && styles.radioOn]} />
                    <View style={styles.recordText}>
                      <Text style={[styles.optionText, r.on && styles.optionTextOn, r.danger && styles.danger]}>{r.title}</Text>
                      <Text style={styles.recordHelp}>{r.help}</Text>
                    </View>
                  </Pressable>
                ))}
              </View>
            </ScrollView>
            <View style={styles.footer}>
              <View style={styles.footerButton}>
                <Button title="Cancelar" kind="secondary" size="sheet" onPress={vm.closeSheet} />
              </View>
              <View style={styles.footerButton}>
                <Button title="Confirmar" size="sheet" disabled={!vm.canSave} onPress={vm.save} />
              </View>
            </View>
          </View>
        </View>
      </Modal>
      <Toast message={vm.toast.message} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.soft },
  content: { padding: sizes.screenPadding, paddingTop: 12, gap: 16 },
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: radii.card, padding: 16, gap: 4 },
  typeCard: { gap: 10 },
  value: { fontFamily: fonts.bodySemi, fontSize: 16, lineHeight: 22, color: colors.title },
  typeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  typeText: { flex: 1 },
  signOut: {
    minHeight: sizes.button,
    borderRadius: radii.control,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  pressed: { backgroundColor: colors.soft },
  signOutText: { color: colors.primary },
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(34,27,71,0.45)' },
  sheet: { maxHeight: '96%', backgroundColor: colors.surface, borderTopLeftRadius: 20, borderTopRightRadius: 20, ...shadow.sheet },
  sheetHeader: { paddingHorizontal: sizes.screenPadding, paddingTop: 14, paddingBottom: 4, gap: 4 },
  warning: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: colors.text2 },
  list: { paddingHorizontal: sizes.screenPadding, paddingBottom: 8, gap: 4 },
  group: { gap: 6, paddingTop: 6 },
  option: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, paddingHorizontal: 12, borderRadius: radii.control, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface },
  optionOn: { backgroundColor: colors.chosen, borderColor: colors.primary, borderWidth: 1.5 },
  radio: { width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: colors.border },
  radioOn: { borderWidth: 6, borderColor: colors.primary },
  optionText: { flex: 1, fontFamily: fonts.bodyMedium, fontSize: 14, lineHeight: 19, color: colors.text },
  optionTextOn: { fontFamily: fonts.bodySemi, color: colors.title },
  footer: { flexDirection: 'row', gap: 10, paddingHorizontal: sizes.screenPadding, paddingTop: 12, paddingBottom: 20, borderTopWidth: 1, borderTopColor: colors.line },
  footerButton: { flex: 1 },
  // Material 3 filter chips: 32 dp, 8 dp corners, outlined; chosen with the tonal fill and a leading check.
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { height: 32, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, borderRadius: 8, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  chipOn: { paddingLeft: 8, borderWidth: 0, backgroundColor: colors.chosen },
  chipText: { fontFamily: fonts.bodySemi, fontSize: 14, lineHeight: 20, color: colors.text2 },
  chipTextOn: { color: colors.title },
  picked: { fontFamily: fonts.bodySemi, fontSize: 14, lineHeight: 20, color: colors.title, marginTop: 4 },
  question: { ...type.question, marginTop: 4 },
  record: { alignItems: 'flex-start', paddingVertical: 8 },
  recordText: { flex: 1, gap: 2 },
  recordHelp: { fontFamily: fonts.body, fontSize: 12, lineHeight: 16, color: colors.text2 },
  danger: { color: colors.crimson },
});
