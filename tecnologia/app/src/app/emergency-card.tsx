import { useLastDoses } from '@/features/care';
import { EmergencyCardScreen } from '@/features/emergency-card';

// Route only: the emergency card, above the tabs and without them. Behind the same guard as the tabs.
export default function EmergencyCardRoute() {
  return <EmergencyCardScreen doses={useLastDoses()} />;
}
