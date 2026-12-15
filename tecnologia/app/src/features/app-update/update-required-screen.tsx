import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/shared/ui/form';
import { Porphy } from '@/shared/ui/porphy';
import { makeStyles, useTheme } from '@/shared/ui/theme';
import { useUpdateScreen } from './use-app-config';

// The only screen while the installed version is older than the minimum: there is no way around it.
export function UpdateRequiredScreen() {
  const styles = useStyles();
  const { type } = useTheme();
  const vm = useUpdateScreen();
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <Porphy pose="curious" height={140} />
        <Text accessibilityRole="header" style={[type.screenTitle, styles.center]}>
          Actualiza la app
        </Text>
        {vm.reason && <Text style={[type.body, styles.center]}>Corregimos: {vm.reason}</Text>}
        {vm.update && (
          <View style={styles.button}>
            <Button size="sheet" title="Actualizar" onPress={vm.update} />
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  safe: { flex: 1, backgroundColor: colors.surface },
  content: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap: 16, paddingHorizontal: 28, paddingVertical: 32 },
  center: { textAlign: 'center' },
  button: { alignSelf: 'stretch', marginTop: 8 },
}));
