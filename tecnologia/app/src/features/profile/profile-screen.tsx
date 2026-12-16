import { BottomTabBarHeightContext } from 'expo-router/tabs';
import { useContext, type ReactNode } from 'react';
import { Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Form } from '@/shared/ui/keyboard-form';
import { Snackbar } from '@/shared/ui/snackbar';
import { makeStyles, sizes, useTheme, space } from '@/shared/ui/theme';
import { AboutPanel } from './about-panel';
import { AccountPanel } from './account-panel';
import { ChangeTypeSheet } from './change-type-sheet';
import { EmergencyPanel } from './emergency-panel';
import { HealthPanel } from './health-panel';
import { useProfileScreen } from './use-profile-screen';

// «Mi perfil»: Sobre mí as a card, then Mi salud, Para urgencias and App y cuenta folded, in this order (decision 18
// of v1-resto-de-pantallas). The editors fill in without going back (the Form).
export function ProfileScreen({ widgetRow }: { widgetRow?: ReactNode }) {
  const styles = useStyles();
  const { type } = useTheme();
  const vm = useProfileScreen();
  // Inside the tabs the keyboard's bar is lifted by their height; outside (tests) there is none.
  const tabBar = useContext(BottomTabBarHeightContext) ?? 0;
  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <Form contentContainerStyle={styles.content} toolbarOffset={tabBar}>
        <Text accessibilityRole="header" style={type.screenTitle}>
          Mi perfil
        </Text>
        {vm.about && <AboutPanel args={vm.about} />}
        {vm.health && <HealthPanel args={vm.health} onChangeType={vm.openSheet} say={vm.toast.show} />}
        {vm.emergency && <EmergencyPanel args={vm.emergency} />}
        {vm.account && <AccountPanel args={vm.account} onSignOut={vm.signOut} signingOut={vm.signingOut} say={vm.toast.show} widgetRow={widgetRow} />}
      </Form>
      <ChangeTypeSheet vm={vm} />
      <Snackbar message={vm.toast.message} action={vm.toast.action} onAction={vm.toast.hide} />
    </SafeAreaView>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  safe: { flex: 1, backgroundColor: colors.surface },
  content: { padding: sizes.screenPadding, paddingTop: space.screenTop, gap: 16 },
}));
