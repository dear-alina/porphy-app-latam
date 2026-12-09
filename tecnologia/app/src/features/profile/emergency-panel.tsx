import { Note } from '@/shared/ui/form';
import { EmergencyEditor } from './emergency-editor';
import { Panel, Row } from './panel';
import { useEmergencyPanel } from './use-emergency-panel';
import type { PanelArgs } from './use-profile-screen';

// «Para urgencias» (board B3): what the emergency card shows.
export function EmergencyPanel({ args }: { args: PanelArgs }) {
  const vm = useEmergencyPanel(args);
  return (
    <Panel
      title="Para urgencias"
      editing={vm.editing}
      locked={vm.locked}
      onEdit={vm.edit}
      onCancel={vm.cancel}
      onSave={vm.save}
      canSave={vm.canSave}
      editor={
        <>
          <Note>Salen en tu tarjeta de urgencias.</Note>
          <EmergencyEditor vm={vm.editor} />
        </>
      }>
      <Note>Salen en tu tarjeta de urgencias.</Note>
      {vm.rows.map((r) => (
        <Row key={r.label} label={r.label} value={r.value} />
      ))}
    </Panel>
  );
}
