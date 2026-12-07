import { Feather } from '@expo/vector-icons';
import { Redirect, useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts, radii, sizes, type } from '@/shared/ui/theme';
import { useTodaysLightScreen } from './use-todays-light';

const LEVEL_COLOR = { low: colors.uvLow, moderate: colors.uvMid, high: colors.uvHigh, none: colors.line } as const;
const LEGEND = [
  { level: 'low', text: 'Bajo · 0–2' },
  { level: 'moderate', text: 'Moderado · 3–5' },
  { level: 'high', text: 'Alto · 6+' },
] as const;

function Pill({ children, dot, icon }: { children: string; dot?: string; icon?: 'map-pin' }) {
  return (
    <View style={styles.pill}>
      {dot && <View style={[styles.dot, { backgroundColor: dot }]} />}
      {icon && <Feather name={icon} size={14} color={colors.text2} />}
      <Text style={styles.pillText}>{children}</Text>
    </View>
  );
}

function Button({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}>
      <Text style={[type.button, styles.buttonText]}>{label}</Text>
    </Pressable>
  );
}

// The prototype's «light» screen (paintLight, D189): the day's level as the title, its stretch and the place
// in two pills, the source, and the 24 hours with the «now» mark. Never says it is safe to go out.
export function TodaysLightScreen() {
  const vm = useTodaysLightScreen();
  const router = useRouter();
  const back = () => (router.canGoBack() ? router.back() : router.replace('/home'));
  // Light does not affect AIP, ADP or the hepatic family: there is no light screen for them.
  if (vm.status === 'hidden') return <Redirect href="/home" />;

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <View style={styles.nav}>
        <Pressable accessibilityRole="button" accessibilityLabel="Volver" onPress={back} hitSlop={8} style={styles.back}>
          <Feather name="chevron-left" size={22} color={colors.link} />
          <Text style={styles.backText}>Volver</Text>
        </Pressable>
        <Text accessibilityRole="header" style={styles.navTitle}>
          Luz del día
        </Text>
        <View style={styles.back} />
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={type.screenTitle}>{vm.title}</Text>

        {vm.status === 'loading' && <Text style={[type.hint, styles.gap]}>Buscando la luz de tu zona…</Text>}

        {vm.status === 'needs-permission' && (
          <View style={styles.gap}>
            <Text style={type.body}>Activa la ubicación aproximada para ver la luz de tu zona.</Text>
            <Button label="Activar ubicación" onPress={() => void vm.activate()} />
          </View>
        )}

        {vm.status === 'unavailable' && (
          <View style={styles.gap}>
            <Text style={type.body}>No pudimos traer la luz de hoy.</Text>
            <Button label="Intentar otra vez" onPress={vm.retry} />
          </View>
        )}

        {(vm.peak || vm.place) && (
          <View style={styles.pills}>
            {vm.peak && <Pill dot={LEVEL_COLOR[vm.peak.level]}>{vm.peak.text}</Pill>}
            {vm.place && <Pill icon="map-pin">{vm.place}</Pill>}
          </View>
        )}

        {vm.stale && <Text style={[type.body, styles.caution, styles.gap]}>{vm.stale}</Text>}
        {vm.notes.map((note) => (
          <Text key={note} style={[type.hint, styles.note]}>
            {note}
          </Text>
        ))}
        {vm.updated && <Text style={[type.hint, styles.note, vm.status === 'stale' && styles.caution]}>{vm.updated}</Text>}
        {vm.status === 'stale' && <Button label="Intentar otra vez" onPress={vm.retry} />}

        {vm.hours && (
          <View style={styles.card}>
            <View style={styles.cardRow}>
              <Text style={styles.cardLabel}>Índice UV por hora</Text>
              <Text style={styles.cardSub}>Hoy</Text>
            </View>
            <View accessible accessibilityLabel={`Índice UV por hora. ${vm.peak?.text ?? ''}`} style={styles.stripWrap}>
              <View style={styles.strip}>
                {vm.hours.map((level, hour) => (
                  <View key={hour} style={[styles.hour, { backgroundColor: LEVEL_COLOR[level] }]} />
                ))}
              </View>
              <View testID="now-mark" style={[styles.now, { left: `${vm.now * 100}%` }]} />
            </View>
            <View style={styles.hourLegend}>
              <Text style={styles.cardSub}>0:00</Text>
              <Text style={styles.cardSub}>12:00</Text>
              <Text style={styles.cardSub}>24:00</Text>
            </View>
            <View style={styles.legend}>
              {LEGEND.map((item) => (
                <View key={item.level} style={styles.legendItem}>
                  <View style={[styles.swatch, { backgroundColor: LEVEL_COLOR[item.level] }]} />
                  <Text style={styles.legendText}>{item.text}</Text>
                </View>
              ))}
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface },
  nav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, minHeight: 48 },
  back: { flexDirection: 'row', alignItems: 'center', minWidth: 80, minHeight: 44 },
  backText: { ...type.control, color: colors.link },
  navTitle: { ...type.sheetTitle, textAlign: 'center' },
  content: { padding: sizes.screenPadding, paddingTop: 6, gap: 4 },
  gap: { marginTop: 12, gap: 12 },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radii.pill,
    paddingVertical: 6,
    paddingLeft: 8,
    paddingRight: 12,
    maxWidth: '100%',
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  pillText: { ...type.caption, fontFamily: fonts.bodyMedium, color: colors.text2, flexShrink: 1 },
  note: { marginTop: 8 },
  caution: { color: colors.caution },
  button: {
    minHeight: sizes.button,
    borderRadius: radii.control,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    marginTop: 8,
  },
  buttonPressed: { backgroundColor: colors.primaryPressed },
  buttonText: { color: colors.onPrimary },
  card: { marginTop: 14, borderWidth: 1, borderColor: colors.line, borderRadius: radii.card, paddingVertical: 14, paddingHorizontal: 16 },
  cardRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 12, gap: 8 },
  cardLabel: { ...type.section, color: colors.link },
  cardSub: { ...type.caption, fontFamily: fonts.bodyMedium },
  stripWrap: { position: 'relative' },
  strip: { flexDirection: 'row', gap: 2 },
  hour: { flex: 1, height: 26, borderRadius: 3 },
  now: { position: 'absolute', top: -4, bottom: -4, width: 3, marginLeft: -1.5, borderRadius: 2, backgroundColor: colors.title },
  hourLegend: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 12, rowGap: 4, marginTop: 8 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  swatch: { width: 10, height: 10, borderRadius: 4 },
  legendText: { ...type.caption, fontFamily: fonts.body, color: colors.text2 },
});
