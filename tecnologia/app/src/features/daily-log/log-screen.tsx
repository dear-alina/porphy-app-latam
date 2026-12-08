import { Feather } from '@expo/vector-icons';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Toast } from '@/shared/ui/toast';
import { colors, fonts, radii, sizes, type } from '@/shared/ui/theme';
import { AddSymptomSheet } from './add-symptom-sheet';
import { LightBlock, MarksBlock, MoodBlock, SymptomsBlock } from './log-blocks';
import { MonthSheet } from './month-sheet';
import { OwnFieldSheet } from './own-field-sheet';
import { SaveBar } from './save-bar';
import { useLogScreen } from './use-log-screen';
import { WeekStrip } from './week-strip';

// The prototype's «log» (LOG-V2): the week and the month, the chosen day, its marks, the mood, the light
// for the skin types, the symptoms, and the save bar of G2. The log never interprets (RNF-07).
export function LogScreen() {
  const vm = useLogScreen(); // the only logic the screen knows

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.nav}>
          <Text accessibilityRole="header" style={type.screenTitle}>
            Registro
          </Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Mes" onPress={vm.openMonth} style={styles.monthButton}>
            <Feather name="calendar" size={18} color={colors.primary} />
            <Text style={styles.monthText}>Mes</Text>
          </Pressable>
        </View>

        <WeekStrip today={vm.today} selected={vm.selected} summaryOf={vm.summaryOf} onSelect={vm.select} />
        <Text style={styles.said}>{vm.selectedLine}</Text>

        <View style={styles.titleRow}>
          <Text accessibilityRole="header" style={styles.dayTitle}>
            {vm.title}
          </Text>
          {!vm.isToday && (
            <Pressable accessibilityRole="button" onPress={vm.backToToday} style={styles.back}>
              <Text style={styles.backText}>Volver a hoy</Text>
            </Pressable>
          )}
        </View>
        {vm.loadFailed && <Text style={styles.notice}>No se pudo leer el día guardado. Lo que escribas se guarda igual.</Text>}

        <MarksBlock vm={vm} />
        <MoodBlock vm={vm} />
        <LightBlock vm={vm} />
        <SymptomsBlock vm={vm} />
      </ScrollView>
      <View style={styles.saveBar}>
        <SaveBar status={vm.status} onSave={vm.save} />
      </View>

      <MonthSheet key={vm.monthOpen ? `open:${vm.selected}` : 'closed'} visible={vm.monthOpen} today={vm.today} selected={vm.selected} summaryOf={vm.summaryOf} onPick={vm.pickFromMonth} onClose={vm.closeMonth} />
      <AddSymptomSheet key={vm.adding ?? 'closed'} block={vm.adding} suggestions={vm.layout.suggestions} onAdd={vm.addField} onClose={vm.closeAdd} />
      <OwnFieldSheet key={vm.field?.code ?? 'closed'} field={vm.field} history={vm.historyRows} onRename={vm.renameField} onArchive={vm.archiveField} onDelete={vm.deleteField} onClose={vm.closeFieldSheet} />
      <Toast message={vm.toast.message} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FBFAF6' },
  content: { paddingHorizontal: sizes.screenPadding, paddingTop: 8, paddingBottom: 24, gap: 12 },
  nav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  monthButton: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44, paddingHorizontal: 12, borderRadius: radii.control, backgroundColor: colors.lavender },
  monthText: { fontFamily: fonts.bodySemi, fontSize: 14, color: colors.primary },
  said: { minHeight: 18, textAlign: 'center', fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: colors.text2, marginTop: -6 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  dayTitle: { flex: 1, fontFamily: fonts.displayBold, fontSize: 26, lineHeight: 30, color: colors.title },
  back: { minHeight: 44, justifyContent: 'center' },
  backText: { fontFamily: fonts.bodyBold, fontSize: 12, color: colors.primary, backgroundColor: colors.lavender, paddingVertical: 4, paddingHorizontal: 10, borderRadius: radii.pill, overflow: 'hidden' },
  notice: { fontFamily: fonts.body, fontSize: 13, color: colors.muted },
  saveBar: { paddingHorizontal: sizes.screenPadding, borderTopWidth: 1, borderTopColor: colors.line, backgroundColor: '#FBFAF6' },
});
