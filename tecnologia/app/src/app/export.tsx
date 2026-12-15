import { RecordExportScreen } from '@/features/record-export';

// Route only: «Llevarme mi registro», opened from «App y cuenta». Behind the same guard as the tabs.
export default function ExportRoute() {
  return <RecordExportScreen />;
}
