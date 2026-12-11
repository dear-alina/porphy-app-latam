import { useState } from 'react';
import { BottomSheet, SheetButton } from '@/shared/ui/bottom-sheet';
import { ColorPicker } from '@/shared/ui/color-picker';
import { TextField } from '@/shared/ui/form';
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
      <TextField label="Nombre de la enfermedad" kind="shortName" value={name} onChangeText={setName} autoFocus />
      <ColorPicker label="Color" options={colorsList} value={color} onChange={setColor} />
    </BottomSheet>
  );
}
