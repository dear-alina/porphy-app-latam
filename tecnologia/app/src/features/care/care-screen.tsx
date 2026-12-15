import { Feather } from '@expo/vector-icons';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { InfoBox, TagChip, type TagTone } from '@/shared/ui/blocks';
import { IconButton } from '@/shared/ui/controls';
import { Button } from '@/shared/ui/form';
import { fonts, makeStyles, radii, sizes, space, useTheme } from '@/shared/ui/theme';
import { AnswerButton, DoseQuestionRow, FreeDoseRow } from './dose-rows';
import { StopSheet } from './stop-sheet';
import { TreatmentSheet } from './treatment-sheet';
import { useCare, type TreatmentCard, type TreatmentGroup } from './use-care';

const STATUS_TONE: Record<TreatmentCard['status'], TagTone> = { active: 'outline', considering: 'lavender', stopped: 'grey' };

// The «Cuidados» tab, as the prototype's treatments list (sortTxCards): the note, the header with how many are
// active and the next reminder, and one card per treatment with today's dose at its foot.
export function CareScreen() {
  const styles = useStyles();
  const { colors, type } = useTheme();
  const vm = useCare();
  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.top}>
          <Text accessibilityRole="header" style={type.screenTitle}>
            Cuidados
          </Text>
          <IconButton icon="plus" label="Añadir tratamiento" color={colors.primary} onPress={vm.add} />
        </View>
        <InfoBox>No se sincroniza con tu historia clínica.</InfoBox>

        {vm.empty ? (
          <View style={styles.empty}>
            <Text style={type.body}>Aún no tienes tratamientos.</Text>
            <Button title="Añadir tratamiento" onPress={vm.add} />
          </View>
        ) : (
          !vm.loading && (
            <>
              <View style={styles.heading}>
                <Text accessibilityRole="header" style={styles.eyebrow}>
                  {vm.heading}
                </Text>
                <Text style={styles.count}>{vm.activeText}</Text>
                {vm.reminder && (
                  <View style={styles.reminder}>
                    <View style={styles.pulse} />
                    <Text numberOfLines={1} style={styles.reminderText}>
                      {vm.reminder}
                    </Text>
                  </View>
                )}
              </View>
              {vm.grouped ? vm.groups.map((g) => <Group key={g.id} group={g} />) : <Cards group={vm.groups[0]} />}
            </>
          )
        )}
      </ScrollView>
      <TreatmentSheet vm={vm.form} />
      <StopSheet vm={vm.stop} />
    </SafeAreaView>
  );
}

function Group({ group }: { group: TreatmentGroup }) {
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <View style={styles.group}>
      <View style={styles.groupHead}>
        <Pressable accessibilityRole="button" accessibilityLabel={`${group.name}. ${group.summary}`} accessibilityState={{ expanded: group.open }} onPress={group.toggle} style={styles.groupMain}>
          <View style={[styles.dot, { backgroundColor: group.dot }]} />
          <View style={styles.groupText}>
            <Text style={styles.groupName}>{group.name}</Text>
            <Text style={styles.groupSummary}>{group.summary}</Text>
          </View>
          <Feather name={group.open ? 'chevron-up' : 'chevron-down'} size={20} color={colors.onSurfaceVariant} />
        </Pressable>
        <IconButton icon="plus" label={`Añadir un tratamiento para ${group.name}`} color={colors.primary} onPress={group.add} />
      </View>
      {group.open && <Cards group={group} />}
    </View>
  );
}

function Cards({ group }: { group: TreatmentGroup }) {
  const styles = useStyles();
  return (
    <View style={styles.cards}>
      {group.cards.map((c) => (
        <Card key={c.id} card={c} />
      ))}
      {group.more > 0 && <Button title={`Ver ${group.more} más`} kind="text" onPress={group.showAll} />}
    </View>
  );
}

function Card({ card }: { card: TreatmentCard }) {
  const styles = useStyles();
  const strip = card.questions.length > 0 || card.free !== null || card.stillTaking !== null;
  return (
    <View style={styles.card}>
      <Pressable accessibilityRole="button" accessibilityLabel={[card.name, card.line, card.statusLabel, ...card.rows.map((r) => `${r.label}: ${r.value}`)].join('. ')} onPress={card.open} style={({ pressed }) => [styles.cardBody, pressed && styles.pressed]}>
        <View style={styles.cardTop}>
          <View style={styles.cardTitle}>
            <Text style={styles.name}>{card.name}</Text>
            <Text style={styles.line}>{card.line}</Text>
          </View>
          <TagChip label={card.statusLabel} tone={STATUS_TONE[card.status]} />
        </View>
        {card.rows.map((r, i) => (
          <View key={r.label} style={[styles.row, i > 0 && styles.rowLine]}>
            <Text style={styles.rowLabel}>{r.label}</Text>
            <Text style={styles.rowValue}>{r.value}</Text>
          </View>
        ))}
      </Pressable>
      {strip && (
        <View style={styles.today}>
          {card.stillTaking && (
            <View style={styles.still}>
              <Text style={styles.question}>¿Lo sigues tomando?</Text>
              <View style={styles.answers}>
                <AnswerButton label="Sí, sigo" hint={card.name} onPress={card.stillTaking.yes} />
                <AnswerButton label="Lo dejé" hint={card.name} onPress={card.stillTaking.no} />
              </View>
            </View>
          )}
          {card.questions.map((q) => (
            <DoseQuestionRow key={q.key} dose={q} />
          ))}
          {card.free && <FreeDoseRow dose={card.free} />}
        </View>
      )}
    </View>
  );
}

const useStyles = makeStyles(({ colors, type }) => ({
  safe: { flex: 1, backgroundColor: colors.surface },
  content: { padding: sizes.screenPadding, paddingTop: space.screenTop, gap: 12 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  empty: { alignItems: 'center', gap: 16, paddingVertical: 32 },
  heading: { gap: 4, marginTop: 4 },
  eyebrow: { ...type.caption, fontFamily: fonts.bodyBold, color: colors.text2 },
  count: { fontFamily: fonts.display, fontSize: 22, lineHeight: 27, color: colors.title },
  reminder: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 8, maxWidth: '100%', minHeight: 30, paddingLeft: 10, paddingRight: 12, paddingVertical: 4, borderRadius: radii.pill, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface },
  pulse: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.link },
  reminderText: { flexShrink: 1, fontFamily: fonts.bodyMedium, fontSize: 12, lineHeight: 17, color: colors.text2 },
  group: { gap: 8 },
  groupHead: { flexDirection: 'row', alignItems: 'center' },
  groupMain: { flex: 1, minHeight: sizes.listItem, flexDirection: 'row', alignItems: 'center', gap: 10 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  groupText: { flex: 1 },
  groupName: { fontFamily: fonts.bodyBold, fontSize: 15, lineHeight: 20, color: colors.title },
  groupSummary: { fontFamily: fonts.body, fontSize: 12, lineHeight: 16, color: colors.text2 },
  cards: { gap: 10 },
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: radii.card, overflow: 'hidden' },
  cardBody: { paddingHorizontal: 16, paddingVertical: 14 },
  pressed: { backgroundColor: colors.soft },
  cardTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginBottom: 6 },
  cardTitle: { flex: 1, gap: 4 },
  name: { fontFamily: fonts.bodyBold, fontSize: 15, lineHeight: 20, color: colors.title },
  line: { fontFamily: fonts.body, fontSize: 12, lineHeight: 16, color: colors.muted },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, paddingVertical: 6 },
  rowLine: { borderTopWidth: 1, borderTopColor: colors.line, borderStyle: 'dashed' },
  rowLabel: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: colors.muted },
  rowValue: { flex: 1, textAlign: 'right', fontFamily: fonts.bodySemi, fontSize: 13, lineHeight: 18, color: colors.text },
  today: { gap: 14, paddingHorizontal: 16, paddingTop: 12, paddingBottom: 14, backgroundColor: colors.soft, borderTopWidth: 1, borderTopColor: colors.line },
  still: { gap: 10 },
  question: { fontFamily: fonts.bodySemi, fontSize: 14, lineHeight: 19, color: colors.title },
  answers: { flexDirection: 'row', gap: 8 },
}));
