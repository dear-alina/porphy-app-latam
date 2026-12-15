import { Text, View } from 'react-native';
import { BottomSheet, SheetButton } from '@/shared/ui/bottom-sheet';
import { IconButton } from '@/shared/ui/controls';
import { Question } from '@/shared/ui/form';
import { PillGroup } from '@/shared/ui/pills';
import { fonts, makeStyles, radii, sizes, space } from '@/shared/ui/theme';
import type { useNotices } from './use-notices';

// «+ Añadir un aviso»: a symptom, from how much and for how many days, and below the sentence it makes.
export function AlertSheet({ draft, onClose }: { draft: ReturnType<typeof useNotices>['draft']; onClose: () => void }) {
  const styles = useStyles();
  return (
    <BottomSheet
      visible={draft !== null}
      onClose={onClose}
      title="Avísame si…"
      footer={
        <>
          <SheetButton title="Cancelar" kind="secondary" onPress={onClose} />
          <SheetButton title="Guardar" disabled={!draft?.sentence} onPress={() => draft?.save()} />
        </>
      }>
      {draft && (
        <>
          <Question>¿Qué síntoma?</Question>
          <PillGroup label="Síntoma" options={draft.fields} value={draft.field} onChange={draft.setField} />
          <Stepper label="Desde cuánto, de 1 a 10" value={draft.value} range={draft.valueRange} onChange={draft.setValue} suffix={draft.value < 10 ? 'o más' : undefined} />
          <Stepper label="Cuántos días seguidos" value={draft.days} range={draft.daysRange} onChange={draft.setDays} suffix="días" />
          <View accessibilityLiveRegion="polite" style={styles.sentence}>
            <Text style={styles.sentenceText}>{draft.sentence ?? 'Elige el síntoma que quieres vigilar.'}</Text>
          </View>
        </>
      )}
    </BottomSheet>
  );
}

function Stepper({ label, value, range, onChange, suffix }: { label: string; value: number; range: { min: number; max: number }; onChange: (v: number) => void; suffix?: string }) {
  const styles = useStyles();
  const set = (next: number) => onChange(Math.min(range.max, Math.max(range.min, next)));
  return (
    <View style={styles.stepper}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.controls}>
        <IconButton icon="minus" label={`${label}: menos`} onPress={() => set(value - 1)} />
        <Text
          accessibilityRole="adjustable"
          accessibilityLabel={label}
          accessibilityValue={{ min: range.min, max: range.max, now: value }}
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
          onAccessibilityAction={(e) => set(value + (e.nativeEvent.actionName === 'increment' ? 1 : -1))}
          style={styles.value}>
          {value}
          {suffix ? <Text style={styles.suffix}> {suffix}</Text> : null}
        </Text>
        <IconButton icon="plus" label={`${label}: más`} onPress={() => set(value + 1)} />
      </View>
    </View>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  stepper: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8, minHeight: sizes.listItem, marginTop: space.field },
  label: { flexShrink: 1, fontFamily: fonts.bodySemi, fontSize: 14, lineHeight: 19, color: colors.onSurface },
  controls: { flexDirection: 'row', alignItems: 'center' },
  value: { minWidth: 76, textAlign: 'center', fontFamily: fonts.displayBold, fontSize: 20, lineHeight: 26, color: colors.title },
  suffix: { fontFamily: fonts.body, fontSize: 14, color: colors.text2 },
  sentence: { marginTop: space.aboveField, borderRadius: radii.control, backgroundColor: colors.lavender, padding: 14 },
  sentenceText: { fontFamily: fonts.bodySemi, fontSize: 14, lineHeight: 20, color: colors.title },
}));
