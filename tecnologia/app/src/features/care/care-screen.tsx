import { ScrollView, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { makeStyles, sizes, useTheme, space } from '@/shared/ui/theme';

// The «Cuidados» tab: its title and what it is for. Treatments and reminders arrive with their own change.
export function CareScreen() {
  const styles = useStyles();
  const { type } = useTheme();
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

const useStyles = makeStyles(({ colors }) => ({
  safe: { flex: 1, backgroundColor: colors.surface },
  content: { padding: sizes.screenPadding, paddingTop: space.screenTop },
  line: { marginTop: 6 },
}));
