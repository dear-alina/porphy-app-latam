import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';
import { OpenRow } from '@/shared/ui/open-row';
import { Button } from '@/shared/ui/form';
import { fonts, makeStyles, radii } from '@/shared/ui/theme';
import { WidgetPreview } from '@/shared/ui/widget-preview';
import { useWidgetInvite } from './use-widget-invite';

// The invitations to place the widget (spec log-widget, «La persona sabe que existe»), with Alina's words from the
// canvas «Cómo descubrir el widget de Porphy». The routes put them where each screen leaves room.

// Home, once: under Porphy's stage.
export function WidgetHomeInvite() {
  const styles = useStyles();
  const vm = useWidgetInvite('home');
  if (!vm.shown) return null;
  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <WidgetPreview count={vm.count} done={false} width={92} />
        <View style={styles.flex}>
          <Text accessibilityRole="header" style={styles.title}>
            Porphy en tu pantalla
          </Text>
          <Text style={styles.text}>Registra tu día con un toque, sin abrir la app.</Text>
        </View>
      </View>
      <Button size="sheet" title="Añadir a mi pantalla" onPress={() => void vm.add()} />
      <Button kind="text" title="Ahora no" onPress={vm.dismiss} />
    </View>
  );
}

// The sheet of the first day logged.
export function WidgetRewardInvite() {
  const styles = useStyles();
  const vm = useWidgetInvite('reward');
  if (!vm.shown) return null;
  return (
    <View style={styles.soft}>
      <View style={styles.row}>
        <WidgetPreview count={vm.count || 1} done width={80} />
        <View style={styles.flex}>
          <Text accessibilityRole="header" style={styles.title}>
            ¿Mañana con un toque?
          </Text>
          <Text style={styles.text}>Pon a Porphy en tu pantalla y registra tu día sin ingresar la app.</Text>
        </View>
      </View>
      <Button size="sheet" title="Añadir a mi pantalla" onPress={() => void vm.add()} />
    </View>
  );
}

// Perfil › App y cuenta: the row to «Porphy en tu pantalla».
export function WidgetProfileRow() {
  const vm = useWidgetInvite('screen');
  const router = useRouter();
  if (!vm.shown) return null;
  return <OpenRow title="Widget de Porphy" line="Registra tu día desde tu pantalla" onPress={() => router.push('/widget')} />;
}

const useStyles = makeStyles(({ colors }) => ({
  card: { borderWidth: 1, borderColor: colors.line, borderRadius: radii.card, padding: 16, gap: 8, backgroundColor: colors.surface },
  soft: { borderRadius: radii.card, padding: 14, gap: 10, backgroundColor: colors.soft, marginTop: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  flex: { flex: 1, gap: 4 },
  title: { fontFamily: fonts.bodyBold, fontSize: 16, lineHeight: 22, color: colors.title },
  text: { fontFamily: fonts.body, fontSize: 13, lineHeight: 19, color: colors.text2 },
}));
