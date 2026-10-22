import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { RepositoriesProvider } from '@/hooks/repositories-provider';

// Sign-in (Identity Platform) is not wired yet: until it is, a synthetic id stands in for the patient.
const SYNTHETIC_UID = 'synthetic-patient-01';

export default function RootLayout() {
  return (
    <RepositoriesProvider uid={SYNTHETIC_UID}>
      <StatusBar style="dark" />
      <Stack />
    </RepositoriesProvider>
  );
}
