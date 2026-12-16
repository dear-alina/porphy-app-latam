import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useRef, type ComponentRef, type ReactNode } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Snackbar } from '@/shared/ui/snackbar';
import { fonts, makeStyles, radii, sizes, useTheme, space } from '@/shared/ui/theme';
import { AddSymptomSheet } from './add-symptom-sheet';
import { AddConditionSheet } from './add-condition-sheet';
import { ConditionsBlock, LightBlock, MarksBlock, MoodBlock, SymptomsBlock } from './log-blocks';
import { MonthSheet } from './month-sheet';
import { ClosedLesionSheet, ClosedLesionsSheet, LesionFollowUpSheet, NewLesionSheet } from './lesion-sheets';
import { OwnFieldSheet } from './own-field-sheet';
import { PhotoViewer } from './photo-viewer';
import { RewardSheet } from './reward-sheet';
import { SaveBar } from './save-bar';
import { useLogScreen } from './use-log-screen';
import { WeekStrip } from './week-strip';

// The prototype's «log» (LOG-V2): the week and the month, the chosen day, its marks, the mood, the light
// for the skin types, the symptoms, and the save bar of G2. The log never interprets (RNF-07).
export function LogScreen({ doses, firstDay }: { doses?: (date: string) => ReactNode; firstDay?: ReactNode }) {
  const styles = useStyles();
  const { colors, type } = useTheme();
  const router = useRouter();
  const vm = useLogScreen(); // the only logic the screen knows
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <ScrollView ref={scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.nav}>
          <Text accessibilityRole="header" style={type.screenTitle}>
            Registro
          </Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Ver el mes" onPress={vm.openMonth} style={styles.monthButton}>
            <Feather name="calendar" size={20} color={colors.primary} />
          </Pressable>
        </View>

        <View style={styles.subRow}>
          <Text style={styles.sub}>{vm.heading.eyebrow}</Text>
          {!vm.isToday && (
            <Pressable accessibilityRole="button" onPress={vm.backToToday} hitSlop={{ top: 12, bottom: 12 }} style={styles.back}>
              <Text style={styles.backText}>Volver a hoy</Text>
            </Pressable>
          )}
        </View>
        <Text accessibilityRole="header" style={styles.dayTitle}>
          {vm.heading.title}
        </Text>
        <WeekStrip today={vm.today} selected={vm.selected} summaryOf={vm.summaryOf} onSelect={vm.select} />
        {vm.loadFailed && <Text style={styles.notice}>No se pudo leer el día guardado. Lo que escribas se guarda igual.</Text>}

        <MarksBlock vm={vm} />
        <MoodBlock vm={vm} />
        <LightBlock vm={vm} />
        <SymptomsBlock vm={vm} />
        <ConditionsBlock vm={vm} />
        {doses?.(vm.selected)}
      </ScrollView>
      <View style={styles.saveBar}>
        <SaveBar status={vm.status} button={vm.saveButton} progress={vm.saveProgress} onPress={() => vm.pressSave() === 'top' && scroll.current?.scrollTo({ y: 0, animated: true })} />
      </View>

      <MonthSheet key={vm.monthOpen ? `month:${vm.selected}` : 'month'} visible={vm.monthOpen} today={vm.today} selected={vm.selected} summaryOf={vm.summaryOf} onPick={vm.pickFromMonth} onClose={vm.closeMonth} />
      <AddSymptomSheet key={`add:${vm.adding?.block ?? ''}:${vm.adding?.conditionId ?? ''}`} block={vm.adding?.block ?? null} forCondition={vm.adding?.conditionName} suggestions={vm.layout.suggestions} onAdd={vm.addField} onClose={vm.closeAdd} />
      <OwnFieldSheet key={`field:${vm.field?.code ?? ''}`} field={vm.field} history={vm.historyRows} dayTitle={vm.heading.title} value={vm.field ? vm.day.values[vm.field.code] : undefined} note={vm.field ? vm.day.notes[vm.field.code] ?? '' : ''} onChange={(v) => vm.field && vm.setValue(vm.field.code, v)} onNote={(n) => vm.field && vm.setNote(vm.field.code, n)} onRename={vm.renameField} onArchive={vm.archiveField} onDelete={vm.deleteField} onClose={vm.closeFieldSheet} />
      <RewardSheet
        reward={vm.reward}
        firstDay={firstDay}
        onClose={vm.closeReward}
        onCard={() => {
          vm.closeReward();
          router.push('/emergency-card');
        }}
      />
      <AddConditionSheet key={`cond:${vm.addingCondition}`} visible={vm.addingCondition} colorsList={vm.conditionColors} firstColor={vm.nextConditionColor} onAdd={vm.addCondition} onClose={vm.closeAddCondition} />
      <NewLesionSheet key={`new:${vm.lesions.newLesionOpen ? vm.selected : ''}`} lesions={vm.lesions} />
      <LesionFollowUpSheet key={`lesion:${vm.lesions.lesion?.id ?? ''}:${vm.selected}`} lesions={vm.lesions} />
      <ClosedLesionsSheet lesions={vm.lesions} />
      <ClosedLesionSheet key={`closed:${vm.lesions.closedLesion?.id ?? ''}`} lesions={vm.lesions} />
      <PhotoViewer lesions={vm.lesions} />
      <vm.lesions.CaptureView visible={vm.lesions.captureOpen} onPhoto={vm.lesions.photoTaken} onClose={vm.lesions.closeCapture} />
      <Snackbar message={vm.toast.message} action={vm.toast.action} onAction={vm.toast.hide} />
    </SafeAreaView>
  );
}

const useStyles = makeStyles(({ colors, type }) => ({
  safe: { flex: 1, backgroundColor: colors.logSurface },
  content: { paddingHorizontal: sizes.screenPadding, paddingTop: space.screenTop, paddingBottom: 24, gap: 12 },
  nav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  // Only the calendar, as the prototype's button (revision of 09-12-2026).
  monthButton: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: radii.control, backgroundColor: colors.lavender },
  // The prototype's .day-sub, .day-title and .back-today.
  subRow: { flexDirection: 'row', alignItems: 'center', minHeight: 22, marginTop: 2 },
  sub: { ...type.section, flex: 1 },
  dayTitle: { ...type.screenTitle, fontSize: 26, lineHeight: 31, marginTop: -8 }, // 4 under the eyebrow
  back: { marginLeft: 'auto' },
  backText: { ...type.caption, color: colors.primary, backgroundColor: colors.lavender, paddingVertical: 3, paddingHorizontal: 8, borderRadius: radii.pill, overflow: 'hidden' },
  notice: { fontFamily: fonts.body, fontSize: 13, color: colors.muted },
  saveBar: { paddingHorizontal: sizes.screenPadding, borderTopWidth: 1, borderTopColor: colors.line, backgroundColor: colors.logSurface },
}));
