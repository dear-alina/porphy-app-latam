import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Modal, Pressable, Text, View } from 'react-native';
import { BottomSheet, SheetButton } from '@/shared/ui/bottom-sheet';
import { SwitchRow } from '@/shared/ui/controls';
import { Dialog } from '@/shared/ui/dialog';
import { Button } from '@/shared/ui/form';
import { PillGroup } from '@/shared/ui/pills';
import { LegalSheet } from '@/shared/ui/legal-sheet';
import type { SnackbarAction } from '@/shared/ui/snackbar';
import { fonts, makeStyles, radii, sizes, space, useTheme } from '@/shared/ui/theme';
import { Group, Panel } from './panel';
import { accountSummary } from './summaries';
import { useAccountPanel } from './use-account-panel';

const PHOTO_CONSENT =
  'Tus fotos de la piel se guardan en la nube cifradas con una clave de tu cuenta: nadie más puede verlas. Así vuelven contigo si cambias de celular. Puedes apagarlo cuando quieras, y se borran las copias de la nube.';

// «App y cuenta» (board B4): what the person decides about the app and the account.
type AccountArgs = {
  profile: Parameters<typeof useAccountPanel>[0]['profile'];
  uid: string;
  fold?: { open: boolean; onToggle: () => void };
  locked?: boolean;
};

export function AccountPanel({ args, onSignOut, signingOut, say }: { args: AccountArgs; onSignOut: () => void; signingOut: boolean; say: (text: string, action?: SnackbarAction | null) => void }) {
  const styles = useStyles();
  const { colors } = useTheme();
  const router = useRouter();
  const vm = useAccountPanel({ profile: args.profile, uid: args.uid, say });
  return (
    <Panel title="App y cuenta" locked={args.locked} accordion={args.fold ? { ...args.fold, summary: accountSummary(vm.appearance, vm.cloudOn) } : undefined}>
      <Group title="Apariencia">
        <PillGroup label="Apariencia" options={vm.appearances} value={vm.appearance} onChange={vm.setAppearance} columns={3} />
      </Group>

      <Group title="Copias">
        <SwitchRow label="Copia en la nube" description={vm.cloudLine} value={vm.cloudOn} onChange={(next) => void vm.setCloud(next)} />
        <SwitchRow label="Fotos en la nube" description={vm.photosLine} value={vm.photosOn} onChange={vm.setPhotos} disabled={!vm.photosEnabled} />
        <OpenRow title="Llevarme mi registro" line="Un archivo con todo lo que anotaste" onPress={() => router.push('/export')} />
      </Group>

      <Group title="Avisos">
        <OpenRow title="Mis avisos" line="Recordatorios y lo que está programado" onPress={() => router.push('/notifications')} />
      </Group>

      <Group title="Celulares">
        {vm.phones.map((p) => (
          <View key={p.id} style={styles.row}>
            <View accessible accessibilityLabel={`${p.name}, ${p.line}`} style={styles.flex}>
              <Text style={styles.name}>{p.name}</Text>
              <Text style={styles.line}>{p.line}</Text>
            </View>
            {p.canClose && <Button kind="text" edge="end" title="Cerrar sesión" accessibilityLabel={`Cerrar sesión en ${p.name}`} onPress={() => vm.askCloseDevice(p.id)} />}
          </View>
        ))}
      </Group>

      <Group title="Privacidad y términos">
        <View style={styles.row}>
          <View accessible accessibilityLabel={`Política de privacidad y términos de uso. ${vm.termsVersion}. ${vm.termsLine}`} style={styles.flex}>
            <Text style={styles.name}>Política de privacidad y términos de uso</Text>
            <Text style={styles.line}>{vm.termsVersion}</Text>
            <Text style={styles.line}>{vm.termsLine}</Text>
          </View>
          <Button kind="text" edge="end" title="Leer" accessibilityLabel="Leer la privacidad y los términos" onPress={vm.openLegal} />
        </View>
      </Group>

      {/* «Más opciones de la cuenta» and then, as the last thing of the page, «Cerrar sesión», with 24 dp and a line
          between them, also with the options open (decision 19 of v1-resto-de-pantallas). */}
      <View style={styles.more}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Más opciones de la cuenta"
          accessibilityState={{ expanded: vm.moreOpen }}
          onPress={vm.toggleMore}
          style={({ pressed }) => [styles.moreRow, pressed && styles.pressed]}>
          <Text style={styles.moreText}>Más opciones de la cuenta</Text>
          <Feather name={vm.moreOpen ? 'chevron-up' : 'chevron-down'} size={20} color={colors.onSurfaceVariant} />
        </Pressable>
        {vm.moreOpen && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Borrar mi cuenta"
            accessibilityHint="Borra tus datos de este celular y de la nube. No se puede deshacer."
            onPress={vm.askDelete}
            style={({ pressed }) => [styles.delete, pressed && styles.pressed]}>
            <Feather name="trash-2" size={22} color={colors.error} />
            <View style={styles.flex}>
              <Text style={styles.deleteTitle}>Borrar mi cuenta</Text>
              <Text style={styles.line}>Borra tus datos de este celular y de la nube. No se puede deshacer.</Text>
            </View>
          </Pressable>
        )}
      </View>
      <View style={styles.signOut}>
        <Button kind="secondary" title="Cerrar sesión" icon={<Feather name="log-out" size={18} color={colors.primary} />} disabled={signingOut} onPress={onSignOut} />
      </View>

      <BottomSheet
        visible={vm.consentOpen}
        onClose={vm.notNowPhotos}
        title="Fotos en la nube"
        footer={
          <>
            <SheetButton title="Ahora no" kind="secondary" onPress={vm.notNowPhotos} />
            <SheetButton title="Acepto" onPress={vm.acceptPhotos} />
          </>
        }>
        <Text style={styles.body}>{PHOTO_CONSENT}</Text>
      </BottomSheet>

      <Modal visible={vm.legalOpen} animationType="slide" onRequestClose={vm.closeLegal}>
        <LegalSheet
          fullScreen
          version={vm.legal.versionLabel}
          privacy={vm.legal.privacy}
          terms={vm.legal.terms}
          hint={vm.termsLine}
          actions={<Button kind="secondary" title="Cerrar" onPress={vm.closeLegal} />}
        />
      </Modal>

      <Dialog
        visible={vm.dialog === 'cloud-off'}
        title="¿Apagar la copia?"
        text="Lo que ya subió se queda en la nube. Lo nuevo se guarda solo en este celular."
        onDismiss={vm.closeDialog}
        actions={[
          { label: 'Dejarla', onPress: vm.closeDialog },
          { label: 'Apagar', onPress: () => void vm.confirmCloudOff() },
        ]}
      />
      <Dialog
        visible={vm.dialog === 'photos-off'}
        title="¿Borrar las fotos de la nube?"
        text="Se borran las copias de la nube. Las de este celular se quedan."
        onDismiss={vm.closeDialog}
        actions={[
          { label: 'Dejarlas', onPress: vm.closeDialog },
          { label: 'Borrar de la nube', onPress: vm.confirmPhotosOff, kind: 'danger' },
        ]}
      />
      <Dialog
        visible={vm.dialog === 'close-device'}
        title="¿Cerrar la sesión en ese celular?"
        text="Se cerrará la próxima vez que se abra con conexión, y se borrarán los datos que tiene."
        onDismiss={vm.closeDialog}
        actions={[
          { label: 'Cancelar', onPress: vm.closeDialog },
          { label: 'Cerrar sesión', onPress: vm.confirmCloseDevice },
        ]}
      />
      <Dialog
        visible={vm.dialog === 'delete'}
        title="¿Borrar tu cuenta?"
        text="Se borran tu cuenta y todos tus datos, también los de la nube. No se puede deshacer."
        onDismiss={vm.closeDialog}
        actions={[
          { label: 'Cancelar', onPress: vm.closeDialog },
          { label: 'Borrar cuenta', onPress: vm.confirmDelete, kind: 'danger' },
        ]}
      />
      <Dialog visible={vm.dialog === 'deleting'} title="Borrando…" progress dismissible={false} />
      <Dialog
        visible={vm.dialog === 'delete-failed'}
        title="No se borró tu cuenta"
        text="No pudimos borrar tu cuenta. Intenta otra vez."
        onDismiss={vm.closeDialog}
        actions={[
          { label: 'Cancelar', onPress: vm.closeDialog },
          { label: 'Intentar otra vez', onPress: vm.confirmDelete },
        ]}
      />
    </Panel>
  );
}

// A row that opens its own screen.
function OpenRow({ title, line, onPress }: { title: string; line: string; onPress: () => void }) {
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={title} accessibilityHint={line} onPress={onPress} style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <View style={styles.flex}>
        <Text style={styles.name}>{title}</Text>
        <Text style={styles.line}>{line}</Text>
      </View>
      <Feather name="chevron-right" size={20} color={colors.onSurfaceVariant} />
    </Pressable>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  flex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 56, paddingVertical: 8, borderTopWidth: 1, borderTopColor: colors.outlineVariant },
  name: { fontFamily: fonts.bodySemi, fontSize: 15, lineHeight: 21, color: colors.onSurface },
  line: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: colors.onSurfaceVariant },
  more: { marginTop: space.section - space.aboveField, borderTopWidth: 1, borderTopColor: colors.outlineVariant },
  signOut: { marginTop: space.section - space.aboveField, paddingTop: space.section, borderTopWidth: 1, borderTopColor: colors.outlineVariant },
  moreRow: { minHeight: sizes.touch, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderRadius: radii.control },
  moreText: { fontFamily: fonts.bodySemi, fontSize: 14, lineHeight: 20, color: colors.onSurfaceVariant },
  delete: { minHeight: sizes.listItem, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, borderRadius: radii.control },
  deleteTitle: { fontFamily: fonts.bodySemi, fontSize: 15, lineHeight: 21, color: colors.error },
  pressed: { backgroundColor: colors.surfaceContainer },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.onSurface },
}));
