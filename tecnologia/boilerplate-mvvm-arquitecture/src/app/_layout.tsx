import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text } from 'react-native';
import { ServicesProvider } from '@/platform/services';
import { useServices } from '@/platform/use-services';
import { colors } from '@/shared/ui/theme';

// Without the phone's store (web, Expo Go, a build without Firebase) the app runs on the in-memory
// doubles, and says so: nothing written here survives closing the app.
function DemoNotice() {
  const { mode } = useServices();
  if (mode !== 'demo') return null;
  return <Text style={styles.demo}>Modo de demostración: los datos no se guardan al cerrar la app.</Text>;
}

export default function RootLayout() {
  return (
    <ServicesProvider>
      <StatusBar style="dark" />
      <DemoNotice />
      <Stack />
    </ServicesProvider>
  );
}

const styles = StyleSheet.create({
  demo: { backgroundColor: colors.l0, color: colors.text, padding: 8, textAlign: 'center' },
});
