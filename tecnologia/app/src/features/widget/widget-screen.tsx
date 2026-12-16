import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/shared/ui/form';
import { Hint } from '@/shared/ui/notices';
import { ScreenNav } from '@/shared/ui/screen-nav';
import { makeStyles, radii, sizes, useTheme } from '@/shared/ui/theme';
import { WidgetPreview } from '@/shared/ui/widget-preview';
import { useWidgetInvite } from './use-widget-invite';

// «Porphy en tu pantalla», as the prototype's screen 38: a phone's home screen with the two sizes, and the button
// that asks Android to place it (spec log-widget). Opened from Perfil › App y cuenta.
export function WidgetScreen() {
  const styles = useStyles();
  const { type } = useTheme();
  const vm = useWidgetInvite('screen');
  const router = useRouter();
  return (
    <SafeAreaView style={styles.safe}>
      <ScreenNav onBack={() => (router.canGoBack() ? router.back() : router.replace('/profile'))} />
      <ScrollView contentContainerStyle={styles.content}>
        <Text accessibilityRole="header" style={type.screenTitle}>
          Porphy en tu pantalla
        </Text>
        <View style={styles.phone}>
          <LinearGradient colors={['#3B2F7A', '#6E5BB0']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.fill} />
          <View style={styles.top}>
            <WidgetPreview count={vm.count} done={false} width={124} />
            <View style={styles.apps}>
              {[0, 1, 2, 3].map((i) => (
                <View key={i} style={styles.app} />
              ))}
            </View>
          </View>
          <WidgetPreview count={vm.count} done={false} wide width={280} />
        </View>
        <Text style={type.body}>Tócalo y se abre la pantalla de registro del día. Muestra la cantidad de días registrados.</Text>
        {vm.placed ? <Hint done>Ya está en tu pantalla.</Hint> : <Button size="sheet" title="Añadir a mi pantalla" onPress={() => void vm.add()} />}
        <Text style={type.hint}>También: mantén presionada la pantalla de inicio › Widgets › PorphyApp.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  safe: { flex: 1, backgroundColor: colors.surface },
  content: { padding: sizes.screenPadding, paddingTop: 4, gap: 16 },
  phone: { borderRadius: radii.card + 4, overflow: 'hidden', padding: 16, gap: 14, alignItems: 'center' },
  fill: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 },
  top: { flexDirection: 'row', alignItems: 'flex-end', gap: 14, width: 280 },
  apps: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  app: { width: 52, height: 52, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.28)' },
}));
