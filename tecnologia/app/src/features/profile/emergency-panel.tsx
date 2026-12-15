import { Hint } from '@/shared/ui/notices';
import { EmergencyEditor } from './emergency-editor';
import { Panel, Row } from './panel';
import { emergencySummary } from './summaries';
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
      accordion={args.fold ? { ...args.fold, summary: emergencySummary(args.profile.emergency) } : undefined}
      editor={
        <>
          <Hint>Salen en tu tarjeta de urgencias. Todo es opcional.</Hint>
          <EmergencyEditor vm={vm.editor} />
        </>
      }>
      <Hint>Salen en tu tarjeta de urgencias. Todo es opcional.</Hint>
      {vm.rows.map((r) => (
        <Row key={r.label} label={r.label} value={r.value} />
      ))}
    </Panel>
  );
}
