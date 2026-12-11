import { ScrollView, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Snackbar } from '@/shared/ui/snackbar';
import { makeStyles, sizes, useTheme, space } from '@/shared/ui/theme';
import { AboutPanel } from './about-panel';
import { AccountPanel } from './account-panel';
import { ChangeTypeSheet } from './change-type-sheet';
import { EmergencyPanel } from './emergency-panel';
import { HealthPanel } from './health-panel';
import { useProfileScreen } from './use-profile-screen';

// «Mi perfil»: Sobre mí, Mi salud, Para urgencias and App y cuenta, in this order (board B).
export function ProfileScreen() {
  const styles = useStyles();
  const { type } = useTheme();
  const vm = useProfileScreen();
  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text accessibilityRole="header" style={type.screenTitle}>
          Mi perfil
        </Text>
        {vm.about && <AboutPanel args={vm.about} />}
        {vm.health && <HealthPanel args={vm.health} onChangeType={vm.openSheet} say={vm.toast.show} />}
        {vm.emergency && <EmergencyPanel args={vm.emergency} />}
        {vm.account && <AccountPanel args={vm.account} onSignOut={vm.signOut} signingOut={vm.signingOut} say={vm.toast.show} />}
      </ScrollView>
      <ChangeTypeSheet vm={vm} />
      <Snackbar message={vm.toast.message} action={vm.toast.action} onAction={vm.toast.hide} />
    </SafeAreaView>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  safe: { flex: 1, backgroundColor: colors.surface },
  content: { padding: sizes.screenPadding, paddingTop: space.screenTop, gap: 16 },
}));
