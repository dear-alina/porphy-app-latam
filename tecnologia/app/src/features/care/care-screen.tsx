import { ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, sizes, type } from '@/shared/ui/theme';

// The «Cuidados» tab: its title and what it is for. Treatments and reminders arrive with their own change.
export function CareScreen() {
  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text accessibilityRole="header" style={type.screenTitle}>
          Cuidados
        </Text>
        <Text style={[type.subtitle, styles.line]}>Aquí vas a tener tus tratamientos y recordatorios.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface },
  content: { padding: sizes.screenPadding, paddingTop: 12 },
  line: { marginTop: 6 },
});
