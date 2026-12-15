import { useRouter } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { IconBox, InfoBox } from '@/shared/ui/blocks';
import { Button, StickyFooter } from '@/shared/ui/form';
import { FieldError } from '@/shared/ui/notices';
import { ScreenNav } from '@/shared/ui/screen-nav';
import { fonts, makeStyles, radii, sizes, space } from '@/shared/ui/theme';
import { useRecordExport } from './use-record-export';

const INSIDE = ['Los días y tus campos propios', 'Las fotos de la piel de este celular', 'Las otras enfermedades, también las archivadas', 'Los tratamientos con sus tomas'];

// «Llevarme mi registro» (canvas A2): what the file has, who can read it, and its progress while it is made.
export function RecordExportScreen() {
  const styles = useStyles();
  const vm = useRecordExport();
  const router = useRouter();
  const back = () => (router.canGoBack() ? router.back() : router.replace('/profile'));
  return (
    <SafeAreaView style={styles.safe}>
      <ScreenNav title="Llevarme mi registro" onBack={back} />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.box}>
          <View style={styles.head}>
            <IconBox icon="archive" />
            <Text accessibilityRole="header" style={styles.title}>
              Un archivo con todo
            </Text>
          </View>
          {INSIDE.map((line) => (
            <Text key={line} style={styles.line}>
              · {line}
            </Text>
          ))}
        </View>
        <InfoBox tone="amber" title="Quien tenga el archivo puede leer todo tu registro." />
        {vm.building && (
          <View style={styles.box}>
            <View accessible accessibilityRole="progressbar" accessibilityLiveRegion="polite" accessibilityLabel={vm.building.text} style={styles.progress}>
              <Text style={styles.building}>{vm.building.text}</Text>
              <View style={styles.track}>
                <View style={[styles.bar, { width: `${vm.building.total > 0 ? Math.round((vm.building.done / vm.building.total) * 100) : 10}%` }]} />
              </View>
            </View>
            <View style={styles.cancel}>
              <Button kind="text" edge="end" title="Cancelar" accessibilityLabel="Cancelar el archivo" onPress={vm.cancel} />
            </View>
          </View>
        )}
        {vm.error && <FieldError>{vm.error}</FieldError>}
      </ScrollView>
      {!vm.building && (
        <StickyFooter>
          <View style={styles.actions}>
            <View style={styles.action}>
              <Button kind="secondary" size="sheet" title="Cancelar" onPress={back} />
            </View>
            <View style={styles.action}>
              <Button size="sheet" title="Crear archivo" disabled={!vm.ready} onPress={() => void vm.create()} />
            </View>
          </View>
        </StickyFooter>
      )}
    </SafeAreaView>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  safe: { flex: 1, backgroundColor: colors.surface },
  content: { padding: sizes.screenPadding, gap: space.aboveField },
  box: { borderWidth: 1, borderColor: colors.line, borderRadius: radii.card, padding: 16, gap: 8 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  title: { flex: 1, fontFamily: fonts.bodyBold, fontSize: 15, lineHeight: 20, color: colors.title },
  line: { fontFamily: fonts.body, fontSize: 13, lineHeight: 19, color: colors.text2 },
  progress: { gap: 10 },
  building: { fontFamily: fonts.bodySemi, fontSize: 14, lineHeight: 19, color: colors.title },
  track: { height: 6, borderRadius: radii.pill, backgroundColor: colors.lavender, overflow: 'hidden' },
  bar: { height: 6, borderRadius: radii.pill, backgroundColor: colors.link },
  cancel: { alignItems: 'flex-end' },
  actions: { flexDirection: 'row', gap: 10 },
  action: { flex: 1 },
}));
