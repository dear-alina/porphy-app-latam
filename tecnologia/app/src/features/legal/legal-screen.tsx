import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Button } from '@/shared/ui/form';
import { LegalSheet } from '@/shared/ui/legal-sheet';
import { useLegal } from './use-legal';

// The policy and terms to read only, from sign-in: one «Cerrar», nothing is accepted here.
export function LegalScreen() {
  const legal = useLegal(); // the only logic the screen knows
  const router = useRouter();
  return (
    <LegalSheet
      version={legal.versionLabel}
      privacy={legal.privacy}
      terms={legal.terms}
      hint="Solo para leer."
      actions={
        <View style={styles.action}>
          <Button kind="secondary" size="sheet" title="Cerrar" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({ action: { flex: 1 } });
