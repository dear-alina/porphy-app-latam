import { BottomSheet, SheetButton } from '@/shared/ui/bottom-sheet';
import { ColorPicker } from '@/shared/ui/color-picker';
import { TextField } from '@/shared/ui/form';
import type { ConditionsPanelViewModel } from './use-conditions-panel';

// «Editar enfermedad» and «Añadir una enfermedad» in Perfil: the name, with how it will be saved, and one of
// the six colors, each with its name.
export function ConditionSheet({ vm }: { vm: ConditionsPanelViewModel }) {
  const sheet = vm.sheet;
  return (
    <BottomSheet
      visible={!!sheet}
      onClose={vm.close}
      title={sheet?.title}
      footer={
        <>
          <SheetButton title="Cancelar" kind="secondary" onPress={vm.close} />
          <SheetButton title={sheet?.saveTitle ?? 'Guardar'} disabled={!sheet?.canSave} onPress={vm.save} />
        </>
      }>
      {sheet && (
        <>
          <TextField label="Nombre de la enfermedad" kind="shortName" value={sheet.name} onChangeText={vm.setName} error={sheet.nameError} supporting={sheet.savedAs} />
          <ColorPicker label="Color" options={sheet.colors} value={sheet.color} onChange={vm.setColor} />
        </>
      )}
    </BottomSheet>
  );
}
