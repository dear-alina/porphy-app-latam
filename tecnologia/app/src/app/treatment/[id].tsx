import { useLocalSearchParams } from 'expo-router';
import { TreatmentScreen } from '@/features/care';

// Route only: a treatment's page, above the tabs.
export default function TreatmentRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <TreatmentScreen id={id} />;
}
