import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Porphy } from '@/shared/ui/porphy';
import { fonts, makeStyles, radii, sizes, useTheme, space } from '@/shared/ui/theme';
import { useHome } from './use-home';

// The prototype's «home»: .home-hero, the indigo «Today» card (.status-card) with Porphy on its light strip
// (.porphy-card), and the quick access below.
export function HomeScreen() {
  const styles = useStyles();
  const { colors, type } = useTheme();
  const vm = useHome();
  const router = useRouter();
  const openLight = () => router.push('/light');
  const openLog = () => router.navigate('/log');

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.date}>{vm.date}</Text>
        <Text accessibilityRole="header" style={type.screenTitle}>
          {vm.greeting}
        </Text>

        <View style={styles.card}>
          <Text style={styles.label}>Hoy</Text>
          {vm.fact.opensLight ? (
            <Pressable accessibilityRole="link" accessibilityHint="Abre la Luz del día" onPress={openLight} style={styles.factRow}>
              <Text style={styles.fact}>{vm.fact.text}</Text>
              <Feather name="chevron-right" size={20} color={colors.onPrimary} style={styles.chevron} />
            </Pressable>
          ) : (
            <Text style={[styles.fact, styles.factLong]}>{vm.fact.text}</Text>
          )}

          <View style={styles.strip}>
            <View style={styles.porphyRow}>
              <Porphy pose="point" height={64} />
              <View style={styles.porphyBody}>
                {vm.countText && (
                  <Text style={styles.unit}>
                    <Text style={styles.number}>{vm.countText.number}</Text> {vm.countText.unit}
                  </Text>
                )}
                {vm.loggedToday && <Text style={styles.status}>Registrado hoy.</Text>}
              </View>
            </View>
            <View style={styles.actions}>
              <Pressable accessibilityRole="button" onPress={openLog} style={({ pressed }) => [styles.cta, pressed && styles.ctaPressed]}>
                <Text style={[type.button, styles.ctaText]}>Registrar</Text>
              </Pressable>
              {vm.canUndo ? (
                <Pressable accessibilityRole="button" onPress={vm.undo} style={styles.quiet}>
                  <Text style={styles.quietText}>Deshacer</Text>
                </Pressable>
              ) : (
                !vm.loggedToday && (
                  <Pressable accessibilityRole="button" onPress={vm.noSymptoms} style={styles.quiet}>
                    <Text style={styles.quietText}>Sin síntomas</Text>
                  </Pressable>
                )
              )}
            </View>
          </View>
        </View>

        {vm.showsLight && (
          <>
            <Text style={[type.section, styles.section]}>Accesos rápidos</Text>
            <Pressable accessibilityRole="button" onPress={openLight} style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}>
              <View style={styles.rowIcon}>
                <Feather name="sun" size={18} color={colors.link} />
              </View>
              <View style={styles.rowBody}>
                <Text style={type.question}>Luz del día</Text>
                <Text style={type.hint}>El índice UV de hoy en tu zona</Text>
              </View>
              <Feather name="chevron-right" size={18} color={colors.muted} />
            </Pressable>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const useStyles = makeStyles(({ colors, type }) => ({
  safe: { flex: 1, backgroundColor: colors.surface },
  content: { padding: sizes.screenPadding, paddingTop: space.screenTop },
  date: { ...type.caption, color: colors.text2, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 },
  card: { backgroundColor: colors.primary, borderRadius: 24, paddingTop: 18, paddingHorizontal: 18, marginTop: 16, overflow: 'hidden' },
  label: { ...type.caption, fontSize: 11, color: colors.onPrimary, opacity: 0.75, textTransform: 'uppercase', letterSpacing: 1.3 },
  factRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2, minHeight: 48 },
  fact: { fontFamily: fonts.display, fontSize: 26, lineHeight: 30, color: colors.onPrimary, flexShrink: 1 },
  factLong: { fontSize: 20, lineHeight: 26, marginTop: 4 },
  chevron: { opacity: 0.7 },
  strip: { backgroundColor: colors.soft, marginTop: 14, marginHorizontal: -18, paddingHorizontal: 18, paddingVertical: 12, gap: 12 },
  porphyRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  porphyBody: { flex: 1, gap: 4 },
  number: { fontFamily: fonts.bodyBold, fontSize: 21, color: colors.title },
  unit: { fontFamily: fonts.bodyBold, fontSize: 12, color: colors.text2 },
  status: { fontFamily: fonts.bodySemi, fontSize: 12, lineHeight: 16, color: colors.text2 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  cta: {
    flexGrow: 1,
    minHeight: sizes.button,
    borderRadius: radii.control,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  ctaPressed: { backgroundColor: colors.primaryPressed },
  ctaText: { color: colors.onPrimary },
  quiet: { minHeight: sizes.button, paddingHorizontal: 12, justifyContent: 'center' },
  quietText: { ...type.control, color: colors.link },
  section: { marginTop: 22, marginBottom: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderColor: colors.line, borderRadius: radii.card, padding: 14 },
  rowPressed: { backgroundColor: colors.soft },
  rowIcon: { width: 36, height: 36, borderRadius: radii.control, backgroundColor: colors.lavender, alignItems: 'center', justifyContent: 'center' },
  rowBody: { flex: 1, gap: 2 },
}));
