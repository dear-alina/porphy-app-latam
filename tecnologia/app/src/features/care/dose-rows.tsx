import { Feather } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { BottomSheet, SheetButton } from '@/shared/ui/bottom-sheet';
import { fonts, makeStyles, radii, sizes, useTheme } from '@/shared/ui/theme';
import { TimeField } from '@/shared/ui/time-field';
import { parseTime, type DoseQuestion, type FreeDose } from './use-day-doses';

// The question of a planned dose (.tx-today): two answers of the same weight, never red; answered, one line with
// «Cambiar». `named`: with the treatment's name, when it is not inside its own card (the log).
export function DoseQuestionRow({ dose, named }: { dose: DoseQuestion; named?: boolean }) {
  const styles = useStyles();
  const { colors } = useTheme();
  const [changing, setChanging] = useState(false);
  const asks = !dose.answered || changing;
  const choose = (answer: 'yes' | 'no') => {
    dose.answer(answer);
    setChanging(false);
  };
  return (
    <View style={styles.dose}>
      {named && (
        <Text style={styles.name}>
          {dose.name} · {dose.time}
        </Text>
      )}
      {asks ? (
        <>
          <View style={styles.head}>
            <Text style={styles.question}>{dose.question}</Text>
            {!named && <Text style={styles.when}>{dose.when}</Text>}
          </View>
          <View style={styles.answers}>
            <AnswerButton label={dose.yes} hint={`${dose.name}, ${dose.when}`} onPress={() => choose('yes')} />
            <AnswerButton label={dose.no} hint={`${dose.name}, ${dose.when}`} onPress={() => choose('no')} />
          </View>
          {changing && (
            <TextAction
              label="Borrar la respuesta"
              onPress={() => {
                dose.clear();
                setChanging(false);
              }}
            />
          )}
        </>
      ) : (
        <View style={styles.done}>
          <Feather name="check" size={18} color={colors.link} accessibilityElementsHidden importantForAccessibility="no" />
          <Text style={styles.doneText}>
            {dose.answered}
            {!named && <Text style={styles.when}>{`  ${dose.time}`}</Text>}
          </Text>
          <TextAction label="Cambiar" accessibilityLabel={`Cambiar la toma de ${dose.name} de las ${dose.time}`} onPress={() => setChanging(true)} />
        </View>
      )}
    </View>
  );
}

// «Según necesidad»: what was noted that day, with its time, and the button for one more.
export function FreeDoseRow({ dose, named }: { dose: FreeDose; named?: boolean }) {
  const styles = useStyles();
  const { colors } = useTheme();
  const [editing, setEditing] = useState<string | null>(null);
  const [typed, setTyped] = useState('');
  const row = dose.noted.find((n) => n.id === editing) ?? null;
  const time = parseTime(typed);
  return (
    <View style={styles.dose}>
      {named && <Text style={styles.name}>{dose.name} · según necesidad</Text>}
      {dose.noted.map((n) => (
        <View key={n.id} style={styles.done}>
          <Feather name="check" size={18} color={colors.link} accessibilityElementsHidden importantForAccessibility="no" />
          <Text style={styles.doneText}>{n.time}</Text>
          <TextAction
            label="Cambiar"
            accessibilityLabel={`Cambiar la toma de ${dose.name} de las ${n.time}`}
            onPress={() => {
              setTyped(n.time);
              setEditing(n.id);
            }}
          />
        </View>
      ))}
      <View style={styles.answers}>
        <AnswerButton label={dose.add} hint={dose.name} onPress={dose.onAdd} />
      </View>
      <BottomSheet
        visible={row !== null}
        onClose={() => setEditing(null)}
        title="Cambiar la toma"
        subtitle={dose.name}
        footer={
          <>
            <SheetButton
              title="Borrar"
              kind="secondary"
              onPress={() => {
                row?.remove();
                setEditing(null);
              }}
            />
            <SheetButton
              title="Guardar"
              disabled={!time}
              onPress={() => {
                if (time) row?.setTime(time);
                setEditing(null);
              }}
            />
          </>
        }>
        <View style={styles.timeField}>
          <TimeField value={typed} onChange={setTyped} />
        </View>
      </BottomSheet>
    </View>
  );
}

export function AnswerButton({ label, hint, onPress }: { label: string; hint?: string; onPress: () => void }) {
  const styles = useStyles();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityHint={hint} onPress={onPress} style={({ pressed }) => [styles.answer, pressed && styles.pressed]}>
      <Text style={styles.answerText}>{label}</Text>
    </Pressable>
  );
}

export function TextAction({ label, onPress, accessibilityLabel }: { label: string; onPress: () => void; accessibilityLabel?: string }) {
  const styles = useStyles();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? label} onPress={onPress} style={styles.action}>
      <Text style={styles.actionText}>{label}</Text>
    </Pressable>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  dose: { gap: 10 },
  name: { fontFamily: fonts.bodyBold, fontSize: 14, lineHeight: 19, color: colors.title },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 },
  question: { flexShrink: 1, fontFamily: fonts.bodySemi, fontSize: 14, lineHeight: 19, color: colors.title },
  when: { fontFamily: fonts.body, fontSize: 12, lineHeight: 16, color: colors.text2 },
  answers: { flexDirection: 'row', gap: 8 },
  answer: { flex: 1, minHeight: sizes.touch, borderWidth: 1, borderColor: colors.outline, borderRadius: radii.control, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 10, paddingVertical: 6 },
  answerText: { fontFamily: fonts.bodySemi, fontSize: 14, lineHeight: 18, color: colors.link, textAlign: 'center' },
  pressed: { backgroundColor: colors.lavender },
  done: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: sizes.touch },
  doneText: { flex: 1, fontFamily: fonts.bodySemi, fontSize: 14, lineHeight: 19, color: colors.title },
  action: { minHeight: sizes.touch, justifyContent: 'center', alignSelf: 'flex-start' },
  actionText: { fontFamily: fonts.bodySemi, fontSize: 14, color: colors.link, textDecorationLine: 'underline' },
  timeField: { paddingTop: 8 },
}));
