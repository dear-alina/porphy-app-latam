import type { ReactNode } from 'react';
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GroupCard, GroupRow, IconBox, SectionLabel } from '@/shared/ui/blocks';
import { fonts, makeStyles, radii, sizes, useTheme, space } from '@/shared/ui/theme';
import { PorphyStage } from './porphy-stage';
import { useHome } from './use-home';

// The filled row after a crisis: white text on it reaches 8:1, in light and dark.
const ER_FILL = '#9C172D';

// The prototype's home (renderHomeV2): the greeting, the indigo «Hoy» card with its fact and Porphy's stage, the
// emergency card's own row — first and filled in after a crisis — and the quick access below.
// `invite`: the widget's invitation, which the route brings (spec log-widget).
export function HomeScreen({ invite }: { invite?: ReactNode }) {
  const styles = useStyles();
  const { colors, type, scheme } = useTheme();
  const vm = useHome(scheme === 'dark');
  const router = useRouter();
  const { fact, dose } = vm;
  const openFact = () => (fact?.opens === 'light' ? router.push('/light') : router.navigate('/care'));
  const openCard = () => router.push('/emergency-card');

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.date}>{vm.date}</Text>
        <Text accessibilityRole="header" style={type.screenTitle}>
          {vm.greeting}
        </Text>

        {vm.crisis && <EmergencyRow crisis={vm.crisis} onPress={openCard} />}

        <View style={styles.card}>
          <Text style={styles.label}>{fact?.label ?? 'Hoy'}</Text>
          {fact && (
            <Pressable
              accessibilityRole="link"
              accessibilityLabel={[fact.text, fact.detail].filter(Boolean).join('. ')}
              accessibilityHint={fact.opens === 'light' ? 'Abre la Luz del día' : 'Abre Cuidados'}
              onPress={openFact}
              style={styles.fact}>
              <View style={styles.factRow}>
                <Text style={styles.factText}>{fact.text}</Text>
                <Feather name="chevron-right" size={18} color={colors.onPrimary} style={styles.chevron} />
              </View>
              {fact.detail ? <Text style={styles.detail}>{fact.detail}</Text> : null}
            </Pressable>
          )}
          {dose &&
            (dose.answered ? (
              <View style={styles.done}>
                <Feather name="check" size={18} color={colors.onPrimary} accessibilityElementsHidden importantForAccessibility="no" />
                <Text style={styles.doneText}>{dose.answered}</Text>
                <Pressable accessibilityRole="button" accessibilityLabel={`Cambiar la toma de ${dose.name}`} onPress={dose.clear} style={styles.change}>
                  <Text style={styles.changeText}>Cambiar</Text>
                </Pressable>
              </View>
            ) : (
              <Pressable
                accessibilityRole="button"
                accessibilityHint={`${dose.name}, ${dose.time}`}
                onPress={() => dose.answer('yes')}
                style={({ pressed }) => [styles.dose, pressed && styles.dosePressed]}>
                <Text style={styles.doseText}>{dose.yes}</Text>
              </Pressable>
            ))}
          <PorphyStage
            scene={vm.scene}
            pose={vm.pose}
            stage={vm.stage}
            ready={vm.ready}
            logged={vm.logged}
            onPress={(action) => (action === 'log' ? router.navigate('/log') : action === 'undo' ? vm.undo() : vm.noSymptoms())}
          />
        </View>

        {invite}

        {!vm.crisis && <EmergencyRow crisis={null} onPress={openCard} />}

        <SectionLabel style={styles.section}>Accesos rápidos</SectionLabel>
        <GroupCard>
          {vm.shortcuts.map((s) => (
            <GroupRow key={s.id} icon={s.icon} tone={s.tone} title={s.title} subtitle={s.subtitle} onPress={() => router.push(s.href)} />
          ))}
        </GroupCard>
      </ScrollView>
    </SafeAreaView>
  );
}

// The only red on the home (.hm-er): pink under «Hoy», and full crimson on top with what was logged today.
function EmergencyRow({ crisis, onPress }: { crisis: string | null; onPress: () => void }) {
  const styles = useStyles();
  const { colors } = useTheme();
  const lines = crisis ? [crisis, 'Muéstrala a quien te atienda.'] : ['Úsala en una emergencia'];
  return (
    <Pressable
      testID={crisis ? 'er-row-up' : 'er-row'}
      accessibilityRole="button"
      accessibilityLabel={`Tarjeta de urgencias. ${lines.join(' ')}`}
      onPress={onPress}
      style={({ pressed }) => [styles.er, crisis && styles.erUp, pressed && styles.erPressed]}>
      <IconBox icon="file" tone={crisis ? 'onCrimson' : 'emergency'} />
      <View style={styles.erBody}>
        <Text style={[styles.erTitle, crisis && styles.onCrimson]}>Tarjeta de urgencias</Text>
        {lines.map((line) => (
          <Text key={line} style={[styles.erLine, crisis && styles.onCrimson]}>
            {line}
          </Text>
        ))}
      </View>
      <Feather name="chevron-right" size={18} color={crisis ? '#FFFFFF' : colors.crimson} />
    </Pressable>
  );
}

const useStyles = makeStyles(({ colors, type }) => ({
  safe: { flex: 1, backgroundColor: colors.surface },
  content: { padding: sizes.screenPadding, paddingTop: space.screenTop },
  date: { ...type.caption, color: colors.text2, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 },
  card: { backgroundColor: colors.primary, borderRadius: 24, paddingTop: 14, paddingHorizontal: 16, marginTop: 14, overflow: 'hidden' },
  label: { ...type.caption, fontSize: 11, color: colors.onPrimary, opacity: 0.85, textTransform: 'uppercase', letterSpacing: 1.3 },
  fact: { minHeight: sizes.touch, justifyContent: 'center' },
  factRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  factText: { flex: 1, fontFamily: fonts.display, fontSize: 26, lineHeight: 30, color: colors.onPrimary },
  chevron: { opacity: 0.7 },
  detail: { fontFamily: fonts.body, fontSize: 12, lineHeight: 16, color: colors.onPrimary, opacity: 0.85 },
  dose: { minHeight: sizes.touch, marginTop: 10, borderRadius: radii.control, borderWidth: 1.5, borderColor: colors.onPrimary, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12 },
  dosePressed: { opacity: 0.8 },
  doseText: { fontFamily: fonts.bodySemi, fontSize: 14, lineHeight: 19, color: colors.onPrimary },
  done: { marginTop: 4, minHeight: sizes.touch, flexDirection: 'row', alignItems: 'center', gap: 8 },
  doneText: { flex: 1, fontFamily: fonts.bodySemi, fontSize: 14, lineHeight: 19, color: colors.onPrimary },
  change: { minHeight: sizes.touch, justifyContent: 'center', paddingLeft: 8 },
  changeText: { fontFamily: fonts.bodySemi, fontSize: 14, color: colors.onPrimary, textDecorationLine: 'underline' },
  section: { marginTop: 22, marginBottom: 10 },
  er: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: radii.card,
    borderWidth: 1,
    backgroundColor: colors.erSoft,
    borderColor: colors.erEdge,
  },
  erUp: { backgroundColor: ER_FILL, borderColor: ER_FILL },
  erPressed: { opacity: 0.9 },
  erBody: { flex: 1, gap: 2 },
  erTitle: { fontFamily: fonts.bodyBold, fontSize: 14, lineHeight: 19, color: colors.crimson },
  erLine: { fontFamily: fonts.body, fontSize: 12, lineHeight: 17, color: colors.text2 },
  onCrimson: { color: '#FFFFFF' },
}));
