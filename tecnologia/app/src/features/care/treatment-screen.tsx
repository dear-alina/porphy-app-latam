import { useRouter } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SectionLabel } from '@/shared/ui/blocks';
import { Dialog } from '@/shared/ui/dialog';
import { Button } from '@/shared/ui/form';
import { ScreenNav } from '@/shared/ui/screen-nav';
import { fonts, makeStyles, radii, sizes, space, useTheme } from '@/shared/ui/theme';
import { DoseQuestionRow, FreeDoseRow } from './dose-rows';
import { TreatmentSheet } from './treatment-sheet';
import { useTreatment } from './use-treatment';

// A treatment's page: what it is, its next dose and «Tomas».
export function TreatmentScreen({ id }: { id: string }) {
  const styles = useStyles();
  const { type } = useTheme();
  const router = useRouter();
  const back = () => (router.canGoBack() ? router.back() : router.replace('/care'));
  const vm = useTreatment(id, back);
  const t = vm.treatment;
  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safe}>
      <ScreenNav title="Tratamiento" onBack={back} trailing={t ? <Button title="Editar" kind="text" edge="end" onPress={vm.edit} /> : undefined} />
      {!t ? (
        !vm.loading && <Text style={[type.body, styles.gone]}>Este tratamiento ya no está.</Text>
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          <View>
            <Text accessibilityRole="header" style={type.screenTitle}>
              {t.name}
            </Text>
            <Text style={type.subtitle}>{t.line}</Text>
          </View>
          <View style={styles.card}>
            {t.rows.map((r, i) => (
              <View key={r.label} accessible accessibilityLabel={`${r.label}: ${r.value}`} style={[styles.row, i > 0 && styles.line]}>
                <Text style={styles.label}>{r.label}</Text>
                <Text style={styles.value}>{r.value}</Text>
              </View>
            ))}
          </View>
          {(vm.questions.length > 0 || vm.free) && (
            <View style={[styles.card, styles.today]}>
              {vm.questions.map((q) => (
                <DoseQuestionRow key={q.key} dose={q} />
              ))}
              {vm.free && <FreeDoseRow dose={vm.free} />}
            </View>
          )}
          {vm.showsDoses && (
            <View style={styles.doses}>
              <SectionLabel>Tomas</SectionLabel>
              {vm.doses.length === 0 ? (
                <Text style={type.hint}>Todavía no anotaste ninguna.</Text>
              ) : (
                <View style={styles.card}>
                  {vm.doses.map((d, i) => (
                    <View key={d.id} accessible accessibilityLabel={`${d.when}: ${d.answer}`} style={[styles.row, i > 0 && styles.line]}>
                      <Text style={styles.label}>{d.when}</Text>
                      <Text style={styles.value}>{d.answer}</Text>
                    </View>
                  ))}
                </View>
              )}
              {vm.more && <Button title="Ver todas" kind="text" onPress={vm.more} />}
            </View>
          )}
          <Button title="Borrar este tratamiento" kind="danger-text" onPress={vm.remove.ask} />
        </ScrollView>
      )}
      <TreatmentSheet vm={vm.form} />
      <Dialog
        visible={vm.remove.confirming}
        title={`¿Borrar ${t?.name ?? 'el tratamiento'}?`}
        text="Se borra con todas sus tomas. No se puede deshacer."
        onDismiss={vm.remove.cancel}
        actions={[
          { label: 'Dejarlo', onPress: vm.remove.cancel },
          { label: 'Borrar', kind: 'danger', onPress: vm.remove.confirm },
        ]}
      />
    </SafeAreaView>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  safe: { flex: 1, backgroundColor: colors.surface },
  content: { padding: sizes.screenPadding, paddingTop: 4, gap: space.section },
  gone: { padding: sizes.screenPadding },
  card: { borderWidth: 1, borderColor: colors.line, borderRadius: radii.card, backgroundColor: colors.surface, paddingHorizontal: 16, paddingVertical: 4 },
  today: { backgroundColor: colors.soft, paddingVertical: 14, gap: 14 },
  row: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingVertical: 8 },
  line: { borderTopWidth: 1, borderTopColor: colors.line },
  label: { fontFamily: fonts.body, fontSize: 14, lineHeight: 19, color: colors.muted },
  value: { flex: 1, textAlign: 'right', fontFamily: fonts.bodySemi, fontSize: 14, lineHeight: 19, color: colors.text },
  doses: { gap: 8 },
}));
