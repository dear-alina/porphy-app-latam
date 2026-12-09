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

      {/* Tapping outside does not close it: only «Cancelar», «Atrás» or the system back (board I2). */}
      <Modal visible={vm.sheetOpen} transparent animationType="slide" onRequestClose={vm.back}>
        <View style={styles.backdrop}>
          <View accessibilityViewIsModal={!vm.confirming} style={[styles.sheet, vm.step === 1 && styles.sheetTall]}>
            <View style={styles.grab} />
            <View style={styles.sheetHeader}>
              <Text accessibilityRole="header" style={type.sheetTitle}>
                Cambiar tu tipo
              </Text>
              <Text style={styles.stepText}>{vm.step === 1 ? 'Paso 1 de 2 · Elige el nuevo tipo' : 'Paso 2 de 2'}</Text>
            </View>
            {vm.step === 1 ? (
              <ScrollView contentContainerStyle={styles.list}>
                {vm.groups.map((g) => (
                  <View key={g.title} accessibilityRole="radiogroup" accessibilityLabel={g.title} style={styles.group}>
                    <Text style={styles.groupTitle}>{g.title}</Text>
                    {g.items.map((o) => (
                      <Pressable
                        key={o.code}
                        accessibilityRole="radio"
                        accessibilityLabel={o.label}
                        accessibilityState={{ selected: o.on }}
                        onPress={() => vm.pick(o.code)}
                        style={[styles.option, o.on && styles.optionOn]}
                      >
                        <Radio on={o.on} />
                        <Text style={[styles.optionText, o.on && styles.optionTextOn]}>{o.label}</Text>
                      </Pressable>
                    ))}
                  </View>
                ))}
              </ScrollView>
            ) : (
              <ScrollView contentContainerStyle={styles.list}>
                <View style={styles.picked}>
                  <View accessible accessibilityLabel={`Nuevo tipo: ${vm.pickedLabel}`} style={styles.pickedText}>
                    <Text style={styles.pickedCaption}>Nuevo tipo</Text>
                    <Text style={styles.pickedName}>{vm.pickedLabel}</Text>
                  </View>
                  <Pressable accessibilityRole="button" accessibilityLabel="Cambiar el nuevo tipo" onPress={vm.toList} style={styles.textButton}>
                    <Text style={styles.textButtonText}>Cambiar</Text>
                  </Pressable>
                </View>
                <View accessibilityRole="radiogroup" accessibilityLabel="¿Qué hacemos con lo que ya anotaste?" style={styles.group}>
                  <Text style={styles.question}>¿Qué hacemos con lo que ya anotaste?</Text>
                  {vm.records.map((r) => {
                    const red = r.danger && r.on;
                    return (
                      <Pressable
                        key={r.code}
                        accessibilityRole="radio"
                        accessibilityLabel={r.title}
                        accessibilityHint={r.help}
                        accessibilityState={{ selected: r.on }}
                        onPress={() => vm.pickRecords(r.code)}
                        style={[styles.option, styles.record, r.on && styles.optionOn, red && styles.optionDanger]}
                      >
                        <Radio on={r.on} danger={r.danger} />
                        <View style={styles.recordText}>
                          <Text style={[styles.recordTitle, r.danger && styles.danger]}>{r.title}</Text>
                          <Text style={styles.recordHelp}>{r.help}</Text>
                        </View>
                      </Pressable>
                    );
                  })}
                </View>
              </ScrollView>
            )}
            <View style={styles.footer}>
              <View style={styles.footerButton}>
                {vm.step === 1 ? <Button title="Cancelar" kind="secondary" size="sheet" onPress={vm.closeSheet} /> : <Button title="Atrás" kind="secondary" size="sheet" onPress={vm.toList} />}
              </View>
              <View style={styles.footerButton}>
                {vm.step === 1 ? (
                  <Button title="Continuar" size="sheet" disabled={!vm.canContinue} onPress={vm.next} />
                ) : (
                  <Button title={vm.main.title} kind={vm.main.danger ? 'danger' : 'primary'} size="sheet" onPress={vm.onMain} />
                )}
              </View>
            </View>
          </View>
          {vm.confirming && (
            <View style={styles.dialogScrim}>
              <View accessibilityViewIsModal accessibilityRole="alert" style={styles.dialog}>
                <Text accessibilityRole="header" style={styles.dialogTitle}>
                  ¿Borrar todo?
                </Text>
                <Text style={styles.dialogText}>Se borrarán tus días, tus lesiones con sus fotos y los síntomas que agregaste tú. No se puede deshacer.</Text>
                <View style={styles.dialogActions}>
                  <Pressable accessibilityRole="button" onPress={vm.cancelErase} style={styles.dialogButton}>
                    <Text style={[styles.dialogButtonText, { color: colors.primary }]}>Cancelar</Text>
                  </Pressable>
                  <Pressable accessibilityRole="button" onPress={vm.confirmErase} style={styles.dialogButton}>
                    <Text style={[styles.dialogButtonText, styles.danger]}>Borrar todo</Text>
                  </Pressable>
                </View>
              </View>
            </View>
          )}
        </View>
      </Modal>
      <Toast message={vm.toast.message} />
    </SafeAreaView>
  );
}

// A Material 3 radio button: a 20 dp ring with a 10 dp dot when chosen; red for the option that erases.
function Radio({ on, danger }: { on: boolean; danger?: boolean }) {
  const tint = on ? (danger ? colors.crimson : colors.primary) : colors.muted;
  return <View style={[styles.radio, { borderColor: tint }]}>{on && <View style={[styles.radioDot, { backgroundColor: tint }]} />}</View>;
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
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(34,27,71,0.35)' },
  sheet: { maxHeight: '96%', backgroundColor: colors.surface, borderTopLeftRadius: 28, borderTopRightRadius: 28, ...shadow.sheet },
  sheetTall: { height: '95%' }, // step 1 opens almost full, and the next group shows under the edge
  grab: { alignSelf: 'center', width: 38, height: 5, borderRadius: 3, backgroundColor: colors.border, marginTop: 10 },
  sheetHeader: { paddingHorizontal: sizes.screenPadding, paddingTop: 8, paddingBottom: 4, gap: 2 },
  stepText: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: colors.muted },
  list: { paddingHorizontal: sizes.screenPadding, paddingBottom: 12, gap: 8 },
  group: { gap: 8, paddingTop: 4 },
  groupTitle: { fontFamily: fonts.bodyBold, fontSize: 11, lineHeight: 16, letterSpacing: 0.9, textTransform: 'uppercase', color: colors.muted, marginTop: 4 },
  option: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, paddingHorizontal: 12, borderRadius: 12, borderWidth: 1.5, borderColor: colors.line, backgroundColor: colors.surface },
  optionOn: { backgroundColor: colors.soft, borderColor: colors.primary },
  optionDanger: { backgroundColor: colors.dangerSoft, borderColor: colors.crimson },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  radioDot: { width: 10, height: 10, borderRadius: 5 },
  optionText: { flex: 1, fontFamily: fonts.body, fontSize: 14, lineHeight: 19, color: colors.text },
  optionTextOn: { fontFamily: fonts.bodySemi, color: colors.title },
  picked: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, backgroundColor: colors.soft, borderRadius: 12, paddingVertical: 4, paddingLeft: 12, marginTop: 4 },
  pickedText: { flex: 1, paddingVertical: 4 },
  pickedCaption: { fontFamily: fonts.bodyBold, fontSize: 11, lineHeight: 16, letterSpacing: 0.9, textTransform: 'uppercase', color: colors.muted },
  pickedName: { fontFamily: fonts.bodySemi, fontSize: 14, lineHeight: 19, color: colors.title },
  textButton: { minHeight: 48, minWidth: 48, justifyContent: 'center', paddingHorizontal: 12 },
  textButtonText: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.link },
  question: { ...type.question, marginTop: 8 },
  record: { alignItems: 'flex-start' },
  recordText: { flex: 1, gap: 2 },
  recordTitle: { fontFamily: fonts.bodyBold, fontSize: 14, lineHeight: 19, color: colors.title },
  recordHelp: { fontFamily: fonts.body, fontSize: 12, lineHeight: 16, color: colors.muted },
  danger: { color: colors.crimson },
  footer: { flexDirection: 'row', gap: 10, paddingHorizontal: sizes.screenPadding, paddingTop: 12, paddingBottom: 18, borderTopWidth: 1, borderTopColor: colors.line },
  footerButton: { flex: 1 },
  // The Material 3 basic dialog: 28 dp corners, a title, one line and two text buttons on the right.
  dialogScrim: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, justifyContent: 'center', paddingHorizontal: 24, backgroundColor: 'rgba(34,27,71,0.32)' },
  dialog: { backgroundColor: colors.surface, borderRadius: 28, padding: 24, gap: 16, ...shadow.sheet },
  dialogTitle: { fontFamily: fonts.display, fontSize: 24, lineHeight: 30, color: colors.title },
  dialogText: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.text2 },
  dialogActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8 },
  dialogButton: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 14, borderRadius: 24 },
  dialogButtonText: { fontFamily: fonts.bodyBold, fontSize: 14 },
});
