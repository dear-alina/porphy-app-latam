import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BottomSheet, SheetButton } from '@/shared/ui/bottom-sheet';
import { TextField } from '@/shared/ui/form';
import { colors, fonts, radii, type } from '@/shared/ui/theme';
import type { ConditionColor } from './use-log-screen';

// «Añadir una enfermedad» (LOG-V2 openAddCondition): a name and one of six colors, each with its name.
// Mounted again each time it opens (its key), so it starts empty.
export function AddConditionSheet({
  visible,
  colorsList,
  firstColor,
  onAdd,
  onClose,
}: {
  visible: boolean;
  colorsList: readonly { id: ConditionColor; label: string; dot: string }[];
  firstColor: ConditionColor;
  onAdd: (name: string, color: ConditionColor) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState('');
  const [color, setColor] = useState<ConditionColor>(firstColor);
  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title="Añadir una enfermedad"
      subtitle="Otra enfermedad con la que vives. Se guarda en Mi perfil y sale en tu tarjeta de urgencias."
      footer={
        <>
          <SheetButton title="Cancelar" kind="secondary" onPress={onClose} />
          <SheetButton title="Añadir" disabled={name.trim() === ''} onPress={() => onAdd(name, color)} />
        </>
      }
    >
      <TextField label="Nombre de la enfermedad" placeholder="Nombre de la enfermedad" value={name} onChangeText={setName} autoFocus />
      <Text style={styles.q}>Color</Text>
      <View accessibilityRole="radiogroup" accessibilityLabel="Color" style={styles.swatches}>
        {colorsList.map((c) => {
          const on = c.id === color;
          return (
            <Pressable key={c.id} accessibilityRole="radio" accessibilityLabel={c.label} accessibilityState={{ selected: on }} onPress={() => setColor(c.id)} style={[styles.swatch, on && styles.swatchOn]}>
              <View style={[styles.dot, { backgroundColor: c.dot }]} />
              <Text style={[styles.swatchText, on && styles.swatchTextOn]}>{c.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  q: { ...type.question, marginTop: 8 },
  swatches: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  swatch: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 40, borderWidth: 1.5, borderColor: colors.line, borderRadius: radii.pill, paddingHorizontal: 12 },
  swatchOn: { borderColor: colors.primary, backgroundColor: colors.soft },
  dot: { width: 12, height: 12, borderRadius: 6 },
  swatchText: { fontFamily: fonts.bodySemi, fontSize: 13, color: colors.text2 },
  swatchTextOn: { color: colors.primary },
});
