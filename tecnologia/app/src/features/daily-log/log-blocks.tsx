import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { fonts, makeStyles, radii, useTheme } from '@/shared/ui/theme';
import { OpenLesions } from './lesion-sheets';
import { FieldRow, MinutesPicker } from './log-fields';
import type { LogScreenViewModel } from './use-log-screen';

// The blocks of the prototype's log (LOG-V2), in the order of the spec: the marks, the mood, the light and
// the symptoms. Each gets the screen's ViewModel and draws only.
type Props = { vm: LogScreenViewModel };

const MARK_HOSPITAL = require('../../../assets/icons/mark-hospital.svg');
const MARK_PERIOD = require('../../../assets/icons/mark-period.svg');
const FACES = [
  require('../../../assets/icons/mood-1.svg'),
  require('../../../assets/icons/mood-2.svg'),
  require('../../../assets/icons/mood-3.svg'),
  require('../../../assets/icons/mood-4.svg'),
  require('../../../assets/icons/mood-5.svg'),
];
const MOODS = ['Muy mal', 'Mal', 'Normal', 'Bien', 'Muy bien'];

export function MarksBlock({ vm }: Props) {
  const styles = useStyles();
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);
  const { erVisit, hospitalStay, period } = vm.day;
  const marked = erVisit || hospitalStay;
  // D3 (09-12-2026): icon above and a short word under it, so it never breaks in two lines; «Emergencia» is the
  // word used in Peru. Screen readers hear the whole mark.
  const label = hospitalStay ? 'Hospital' : erVisit ? 'Emergencia' : 'Emergencia u hospital';
  const shown = hospitalStay ? 'Hospital' : 'Emergencia';
  return (
    <View style={styles.quick}>
      <View style={styles.qstrip}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={marked ? `${label}, marcado` : label}
          accessibilityState={{ expanded: open, selected: marked }}
          onPress={() => setOpen(!open)}
          style={[styles.qc, (marked || open) && styles.qcOn]}
        >
          <Image source={MARK_HOSPITAL} accessible={false} tintColor={marked || open ? colors.primary : colors.border} style={styles.qicon} />
          <Text numberOfLines={1} style={[styles.qText, (marked || open) && styles.qTextOn]}>
            {shown}
          </Text>
          {marked && <View style={styles.qdot} />}
        </Pressable>
        {vm.showPeriod && (
          <Pressable
            accessibilityRole="checkbox"
            accessibilityLabel="Periodo"
            accessibilityState={{ checked: period }}
            onPress={() => vm.setPeriod(!period)}
            style={[styles.qc, styles.qcDivider, period && styles.qcOn]}
          >
            <Image source={MARK_PERIOD} accessible={false} tintColor={period ? colors.primary : colors.border} style={styles.qicon} />
            <Text numberOfLines={1} style={[styles.qText, period && styles.qTextOn]}>
              Periodo
            </Text>
            {period && <View style={styles.qdot} />}
          </Pressable>
        )}
      </View>
      {open && (
        <View style={styles.qopts}>
          {(
            [
              ['Fui a emergencia', erVisit, () => vm.setErOrHospital(!erVisit, false)],
              ['Me quedé en el hospital', hospitalStay, () => vm.setErOrHospital(false, !hospitalStay)],
            ] as const
          ).map(([text, on, press]) => (
            <Pressable
              key={text}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              onPress={() => {
                press();
                setOpen(false);
              }}
              style={[styles.chip, on && styles.chipOn]}
            >
              <Text style={[styles.chipText, on && styles.chipTextOn]}>{text}</Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}

// The faces, then always in view «Ansiedad», her own feelings and «Añadir un sentimiento» (LOG-V2 renderMind).
export function MoodBlock({ vm }: Props) {
  const styles = useStyles();
  return (
    <View style={styles.card}>
      <Text accessibilityRole="header" style={styles.h3}>
        ¿Cómo te sientes?
      </Text>
      <View accessibilityRole="radiogroup" accessibilityLabel="¿Cómo te sientes?" style={styles.moods}>
        {MOODS.map((m, i) => {
          const on = vm.day.mood === i + 1;
          return (
            <Pressable key={m} accessibilityRole="radio" accessibilityLabel={m} accessibilityState={{ selected: on }} onPress={() => vm.setMood(on ? null : i + 1)} style={[styles.mood, on && styles.moodOn]}>
              <Image source={FACES[i]} accessible={false} style={styles.face} />
              <Text numberOfLines={1} style={[styles.moodText, on && styles.moodTextOn]}>
                {m}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <View style={styles.rows}>
        {vm.layout.mood.map((f) => (
          <FieldRow key={f.code} field={f} value={vm.day.values[f.code]} onChange={(v) => vm.setValue(f.code, v)} onOpenOwn={vm.openFieldSheet} />
        ))}
        <AddRow label="Añadir un sentimiento" onPress={() => vm.openAdd('mood')} />
      </View>
    </View>
  );
}

export function LightBlock({ vm }: Props) {
  const styles = useStyles();
  const light = vm.layout.light;
  if (!light) return null;
  const [time, ...rest] = light;
  return (
    <View style={styles.card}>
      <Text accessibilityRole="header" style={styles.h3}>
        Luz de hoy
      </Text>
      <View style={styles.lightTime}>
        <MinutesPicker field={time} value={vm.day.values[time.code]} onChange={(v) => vm.setValue(time.code, v)} />
      </View>
      <View>
        {rest.map((f) => (
          <FieldRow key={f.code} field={f} value={vm.day.values[f.code]} onChange={(v) => vm.setValue(f.code, v)} />
        ))}
      </View>
    </View>
  );
}

export function SymptomsBlock({ vm }: Props) {
  const styles = useStyles();
  const answer = vm.day.symptoms;
  const skin = vm.layout.skin;
  const lesion = vm.layout.lesion; // the type's lesions: VP, HCP and the skin types
  const hasSkin = skin.length > 0 || lesion !== null;
  return (
    <View style={styles.card}>
      {vm.porphyriaLabel && <CardLabel name={vm.porphyriaLabel.name} dot={vm.porphyriaLabel.dot} />}
      <Text accessibilityRole="header" style={styles.h3}>
        {vm.question}
      </Text>
      <View accessibilityRole="radiogroup" accessibilityLabel={vm.question} style={styles.choice}>
        {(
          [
            ['none', 'Sin síntomas'],
            ['some', 'Sí, algunos'],
          ] as const
        ).map(([value, text]) => {
          const on = answer === value;
          return (
            <Pressable key={value} accessibilityRole="radio" accessibilityState={{ selected: on }} onPress={() => vm.setSymptoms(value)} style={[styles.choiceButton, on && styles.choiceOn]}>
              <Text style={[styles.choiceText, on && styles.choiceTextOn]}>{text}</Text>
            </Pressable>
          );
        })}
      </View>
      <OpenLesions lesions={vm.lesions} />
      {answer === 'some' && (
        <View>
          {hasSkin && (
            <>
              <Text style={styles.sec}>Piel</Text>
              <View style={styles.rows}>
                {skin.map((f) => (
                  <FieldRow key={f.code} field={f} value={vm.day.values[f.code]} onChange={(v) => vm.setValue(f.code, v)} />
                ))}
                {lesion && <AddRow label={`Anotar una ${lesion.noun} nueva`} onPress={vm.lesions.openNewLesion} />}
              </View>
            </>
          )}
          <Text style={styles.sec}>{hasSkin ? 'Otros síntomas' : 'Síntomas'}</Text>
          <View style={styles.rows}>
            {vm.layout.symptoms.map((f) => (
              <FieldRow key={f.code} field={f} value={vm.day.values[f.code]} onChange={(v) => vm.setValue(f.code, v)} onOpenOwn={vm.openFieldSheet} />
            ))}
            <AddRow label="Añadir un síntoma" onPress={() => vm.openAdd('symptoms')} />
          </View>
        </View>
      )}
    </View>
  );
}

function CardLabel({ name, dot }: { name: string; dot: string }) {
  const styles = useStyles();
  return (
    <View style={styles.label}>
      <View style={[styles.labelDot, { backgroundColor: dot }]} />
      <Text style={styles.labelText}>{name}</Text>
    </View>
  );
}

// A card for each other condition, its own question and symptoms, and «Añadir una enfermedad» (LOG-V2
// renderConditions). What is logged here never gives the day a colour (RF-19).
export function ConditionsBlock({ vm }: Props) {
  const styles = useStyles();
  const question = vm.isToday ? '¿Tuviste síntomas hoy?' : '¿Tuviste síntomas ese día?';
  return (
    <View style={styles.conditions}>
      {vm.conditions.map((c) => (
        <View key={c.id} style={styles.card}>
          <CardLabel name={c.name} dot={c.dot} />
          <Text style={styles.h3}>{question}</Text>
          <View accessibilityRole="radiogroup" accessibilityLabel={`${c.name}, ${question}`} style={styles.choice}>
            {(
              [
                ['none', 'Sin síntomas'],
                ['some', 'Sí, algunos'],
              ] as const
            ).map(([value, text]) => {
              const on = c.answer === value;
              return (
                <Pressable
                  key={value}
                  accessibilityRole="radio"
                  accessibilityLabel={`${c.name}: ${text}`}
                  accessibilityState={{ selected: on }}
                  onPress={() => vm.setCondition(c.id, value)}
                  style={[styles.choiceButton, on && styles.choiceOn]}
                >
                  <Text style={[styles.choiceText, on && styles.choiceTextOn]}>{text}</Text>
                </Pressable>
              );
            })}
          </View>
          {c.answer === 'some' && (
            <View style={[styles.rows, styles.condRows]}>
              {c.fields.map((f) => (
                <FieldRow key={f.code} field={f} value={vm.day.values[f.code]} onChange={(v) => vm.setConditionValue(c.id, f.code, v)} onOpenOwn={vm.openFieldSheet} />
              ))}
              <AddRow label="Añadir un síntoma" onPress={() => vm.openAddForCondition(c.id, c.name)} />
            </View>
          )}
        </View>
      ))}
      <AddRow label="Añadir una enfermedad" onPress={vm.openAddCondition} />
    </View>
  );
}

function AddRow({ label, onPress }: { label: string; onPress: () => void }) {
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.act}>
      <View style={styles.plus}>
        <Feather name="plus" size={16} color={colors.link} />
      </View>
      <Text style={styles.actText}>{label}</Text>
    </Pressable>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  quick: { gap: 8 },
  qstrip: { flexDirection: 'row', borderWidth: 1, borderColor: colors.line, borderRadius: 12, backgroundColor: colors.surface, overflow: 'hidden' },
  qc: { flex: 1, minHeight: 60, alignItems: 'center', justifyContent: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 8 },
  qcDivider: { borderLeftWidth: 1, borderLeftColor: colors.line },
  qcOn: { backgroundColor: colors.soft },
  qicon: { width: 16, height: 16 },
  qText: { fontFamily: fonts.bodyMedium, fontSize: 13, color: colors.text2, flexShrink: 1 },
  qTextOn: { color: colors.primary },
  qdot: { position: 'absolute', top: 10, right: 12, width: 7, height: 7, borderRadius: 4, backgroundColor: colors.crimson },
  qopts: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: 12, padding: 12 },
  chip: { minHeight: 48, justifyContent: 'center', borderWidth: 1.5, borderColor: colors.line, backgroundColor: colors.surface, borderRadius: radii.pill, paddingHorizontal: 13 },
  chipOn: { borderColor: colors.primary, backgroundColor: colors.soft },
  chipText: { fontFamily: fonts.bodySemi, fontSize: 13, color: colors.text2 },
  chipTextOn: { color: colors.primary },
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: 12, paddingVertical: 18, paddingHorizontal: 16 },
  h3: { fontFamily: fonts.bodySemi, fontSize: 16, lineHeight: 21, color: colors.title, marginBottom: 14 },
  moods: { flexDirection: 'row', gap: 4 },
  mood: { flex: 1, alignItems: 'center', gap: 4, paddingTop: 8, paddingBottom: 6, borderWidth: 1.5, borderColor: colors.line, borderRadius: 12, backgroundColor: colors.surface },
  moodOn: { borderColor: colors.primary, backgroundColor: colors.soft },
  face: { width: 36, height: 36 },
  moodText: { fontFamily: fonts.bodySemi, fontSize: 11, color: colors.muted },
  moodTextOn: { color: colors.primary },
  more: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 48, alignSelf: 'flex-start' },
  moreText: { fontFamily: fonts.bodySemi, fontSize: 13, color: colors.link },
  rows: {},
  condRows: { marginTop: 14 },
  conditions: { gap: 12 },
  label: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  labelDot: { width: 10, height: 10, borderRadius: 5 },
  labelText: { fontFamily: fonts.displayBold, fontSize: 14, lineHeight: 19, color: colors.title, flexShrink: 1 },
  lightTime: { paddingBottom: 14 },
  choice: { flexDirection: 'row', gap: 8 },
  choiceButton: { flex: 1, minHeight: 50, borderWidth: 1.5, borderColor: colors.line, borderRadius: 12, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  choiceOn: { borderColor: colors.primary, backgroundColor: colors.primary },
  choiceText: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.text },
  choiceTextOn: { color: colors.onPrimary },
  sec: { fontFamily: fonts.bodyBold, fontSize: 11, letterSpacing: 0.8, textTransform: 'uppercase', color: colors.muted, marginTop: 22, marginBottom: 2 },
  act: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 50, borderTopWidth: 1, borderTopColor: colors.line, paddingVertical: 8 },
  plus: { width: 26, height: 26, borderRadius: 8, backgroundColor: colors.soft, alignItems: 'center', justifyContent: 'center' },
  actText: { fontFamily: fonts.bodySemi, fontSize: 14, color: colors.link },
}));
