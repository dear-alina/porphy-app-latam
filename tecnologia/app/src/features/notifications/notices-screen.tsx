import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GroupCard, GroupRow, InfoBox, SectionLabel } from '@/shared/ui/blocks';
import { IconButton, SwitchRow } from '@/shared/ui/controls';
import { Dialog } from '@/shared/ui/dialog';
import { Button } from '@/shared/ui/form';
import { Form, useForm } from '@/shared/ui/keyboard-form';
import { ScreenNav } from '@/shared/ui/screen-nav';
import { TimeField } from '@/shared/ui/time-field';
import { makeStyles, sizes, space, useTheme } from '@/shared/ui/theme';
import { AlertSheet } from './alert-sheet';
import { useNotices } from './use-notices';

// «Mis avisos» (canvas B2): the prototype's grouped card of switches, the summary of what is scheduled, and the
// notices the person asked for about the log.
export function NoticesScreen() {
  const styles = useStyles();
  const { type } = useTheme();
  const vm = useNotices();
  const form = useForm();
  const router = useRouter();
  const [removing, setRemoving] = useState<(typeof vm.alerts)[number] | null>(null);
  return (
    <SafeAreaView style={styles.safe}>
      <ScreenNav title="Mis avisos" onBack={() => (router.canGoBack() ? router.back() : router.replace('/profile'))} />
      <Form form={form} contentContainerStyle={styles.content}>
        {vm.denied && (
          <InfoBox tone="amber" title="Tu celular no deja que la app te avise.">
            <View style={styles.settings}>
              <Button kind="text" title="Abrir ajustes" onPress={vm.openSettings} />
            </View>
          </InfoBox>
        )}

        <SectionLabel>Recordatorios</SectionLabel>
        <GroupCard>
          {vm.switches.map((s) => (
            <View key={s.id} style={styles.padded}>
              <SwitchRow label={s.label} description={s.line} value={s.on} onChange={s.turn} />
              {s.id === 'daily' && vm.dailyTime && (
                <View style={styles.time}>
                  <TimeField value={vm.dailyTime.typed} onChange={vm.dailyTime.type} accessibilityLabel="Hora del recordatorio" />
                </View>
              )}
            </View>
          ))}
        </GroupCard>
        <View style={styles.notes}>
          <Text style={type.hint}>Máximo 3 avisos al día. Las correcciones de información no cuentan.</Text>
          <Text style={type.hint}>Ningún aviso dice lo que registraste ni nombra tu porfiria.</Text>
        </View>

        <SectionLabel style={styles.section}>Lo programado</SectionLabel>
        <GroupCard>
          <GroupRow
            icon="bell"
            title="Próximos 7 días"
            subtitle={vm.count}
            onPress={() => router.push('/notifications/scheduled')}
            trailing={<Text style={[type.button, styles.link]}>Ver todo</Text>}
          />
        </GroupCard>

        <SectionLabel style={styles.section}>Avisos sobre mi registro</SectionLabel>
        <GroupCard>
          {vm.alerts.map((a) => (
            <View key={a.id} style={[styles.padded, styles.alert]}>
              <View style={styles.flex}>
                <SwitchRow label={a.title} description={a.line} value={a.on} onChange={a.turn} />
              </View>
              <IconButton icon="trash-2" label={`Borrar el aviso de ${a.title}`} onPress={() => setRemoving(a)} />
            </View>
          ))}
          <View style={styles.padded}>
            <Text style={[type.hint, styles.help]}>Elige un síntoma y te aviso si lo tienes varios días seguidos.</Text>
            <View style={styles.add}>
              <Button kind="text" title="+ Añadir un aviso" accessibilityLabel="Añadir un aviso" disabled={!vm.canAdd} onPress={vm.startDraft} />
            </View>
          </View>
        </GroupCard>
      </Form>
      <AlertSheet draft={vm.draft} onClose={vm.closeDraft} />
      <Dialog
        visible={removing !== null}
        title="¿Borrar este aviso?"
        text={removing ? `${removing.title}, ${removing.line}.` : undefined}
        onDismiss={() => setRemoving(null)}
        actions={[
          { label: 'Dejarlo', onPress: () => setRemoving(null) },
          {
            label: 'Borrar',
            kind: 'danger',
            onPress: () => {
              removing?.remove();
              setRemoving(null);
            },
          },
        ]}
      />
    </SafeAreaView>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  safe: { flex: 1, backgroundColor: colors.surface },
  content: { padding: sizes.screenPadding, gap: 10 },
  flex: { flex: 1 },
  padded: { paddingHorizontal: 16, paddingVertical: 4 },
  time: { paddingBottom: space.field, maxWidth: 160 },
  notes: { gap: 6, marginTop: 2 },
  section: { marginTop: 12 },
  link: { color: colors.link },
  alert: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingRight: 4 },
  help: { paddingTop: 8 },
  add: { alignItems: 'flex-start', marginLeft: -12 },
  settings: { alignItems: 'flex-start', marginLeft: -12 },
}));
