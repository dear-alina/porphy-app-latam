import { Feather } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { BottomSheet, SheetButton } from '@/shared/ui/bottom-sheet';
import { Checkbox, TextField } from '@/shared/ui/form';
import { fonts, makeStyles, radii, useTheme } from '@/shared/ui/theme';
import type { LogField, OwnField } from './use-log-screen';

type Shape = 'scale' | 'yes-no';
const SHAPES: { value: Shape; title: string; help: string }[] = [
  { value: 'scale', title: 'Del 0 al 10', help: 'Un número, de nada a lo peor' },
  { value: 'yes-no', title: 'Sí o no', help: 'Solo marcar el día' },
];

// «Añadir un síntoma» (RF-17) and, from the mood, «Añadir un sentimiento». Mounted again each time it
// opens (its key), so it starts empty. Suggestions are only offered as
// «Sugeridos», never as advice (RNF-07).
export function AddSymptomSheet({
  block,
  forCondition,
  suggestions,
  onAdd,
  onClose,
}: {
  block: OwnField['block'] | null;
  forCondition?: string; // the name of the other condition it adds to
  suggestions: readonly LogField[];
  onAdd: (input: { label: string; kind: OwnField['kind']; code?: string; keep: boolean }) => void;
  onClose: () => void;
}) {
  const styles = useStyles();
  const { colors } = useTheme();
  const [name, setName] = useState('');
  const [shape, setShape] = useState<Shape>('scale');
  const [keep, setKeep] = useState(true);
  const mood = block === 'mood';
  const shown = mood || forCondition ? [] : suggestions;

  return (
    <BottomSheet
      visible={block !== null}
      onClose={onClose}
      title={mood ? 'Añadir un sentimiento' : 'Añadir un síntoma'}
      subtitle={mood ? 'Cómo te sientes, con tus palabras.' : `${forCondition ? `Para ${forCondition}. ` : ''}Ponle el nombre que le dirías a tu médico.`}
      footer={
        <>
          <SheetButton title="Cancelar" kind="secondary" onPress={onClose} />
          <SheetButton title="Añadir" disabled={name.trim() === ''} onPress={() => onAdd({ label: name, kind: shape, keep })} />
        </>
      }
    >
      {shown.length > 0 && (
        <View style={styles.group}>
          <Text style={styles.subQ}>Sugeridos</Text>
          <View style={styles.chips}>
            {shown.map((f) => (
              <Pressable key={f.code} accessibilityRole="button" accessibilityLabel={`Añadir ${f.label}`} onPress={() => onAdd({ label: f.label, kind: f.kind, code: f.code, keep })} style={styles.chip}>
                <Feather name="plus" size={14} color={colors.link} />
                <Text style={styles.chipText}>{f.label}</Text>
              </Pressable>
            ))}
          </View>
          <Text style={styles.subQ}>O el tuyo</Text>
        </View>
      )}
      <TextField label="Nombre" placeholder={mood ? 'Irritable' : 'Dolor en el pecho'} value={name} onChangeText={setName} autoCapitalize="sentences" />
      <View accessibilityRole="radiogroup" accessibilityLabel="Cómo anotarlo" style={styles.shapes}>
        {SHAPES.map((s) => {
          const on = shape === s.value;
          return (
            <Pressable key={s.value} accessibilityRole="radio" accessibilityState={{ selected: on }} onPress={() => setShape(s.value)} style={[styles.shape, on && styles.shapeOn]}>
              <Text style={styles.shapeTitle}>{s.title}</Text>
              <Text style={styles.shapeHelp}>{s.help}</Text>
            </Pressable>
          );
        })}
      </View>
      <Checkbox label="Que salga todos los días" checked={keep} onChange={setKeep} />
      <Text style={styles.warn}>Después no se puede cambiar cómo se anota.</Text>
    </BottomSheet>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  group: { gap: 8 },
  subQ: { fontFamily: fonts.bodyBold, fontSize: 13, lineHeight: 18, color: colors.text2 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 48, borderWidth: 1.5, borderStyle: 'dashed', borderColor: colors.line, borderRadius: radii.pill, paddingHorizontal: 13 },
  chipText: { fontFamily: fonts.bodySemi, fontSize: 13, color: colors.link },
  shapes: { gap: 8 },
  shape: { borderWidth: 1.5, borderColor: colors.line, borderRadius: 12, paddingVertical: 12, paddingHorizontal: 14, gap: 2 },
  shapeOn: { borderColor: colors.primary, backgroundColor: colors.soft },
  shapeTitle: { fontFamily: fonts.bodySemi, fontSize: 14, lineHeight: 19, color: colors.title },
  shapeHelp: { fontFamily: fonts.body, fontSize: 12, lineHeight: 16, color: colors.muted },
  warn: { fontFamily: fonts.body, fontSize: 12, lineHeight: 16, color: colors.muted },
}));
