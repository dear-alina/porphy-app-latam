import { DateField } from '@/shared/ui/birth-date-field';
import { BottomSheet, SheetButton } from '@/shared/ui/bottom-sheet';
import type { StopTreatmentModel } from './use-stop-treatment';

// «Lo dejé»: when, and nothing else.
export function StopSheet({ vm }: { vm: StopTreatmentModel }) {
  return (
    <BottomSheet
      visible={vm.name !== null}
      onClose={vm.close}
      title="¿Cuándo lo dejaste?"
      subtitle={vm.name ?? undefined}
      footer={
        <>
          <SheetButton title="Cancelar" kind="secondary" onPress={vm.close} />
          <SheetButton title="Guardar" disabled={!vm.canSave} onPress={vm.save} />
        </>
      }>
      <DateField label="Dejé el" value={vm.typed} onChange={vm.setTyped} error={vm.error} />
    </BottomSheet>
  );
}
