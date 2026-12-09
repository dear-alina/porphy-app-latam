import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';
import { Button, Checkbox, Note } from '@/shared/ui/form';
import { LegalSheet } from '@/shared/ui/legal-sheet';
import { fonts, makeStyles } from '@/shared/ui/theme';
import { useAcceptTerms, type AcceptTermsViewModel } from './use-accept-terms';

type Existing = Parameters<typeof useAcceptTerms>[0];

// The end of onboarding, as the prototype's sheet: «Acepto» turns on at the end of the texts; the copy
// in the cloud is a separate, unticked box (EQ-02). With `existing`, only a newer version is accepted.
export function AcceptTermsScreen({ existing = null }: { existing?: Existing }) {
  const styles = useStyles();
  const vm: AcceptTermsViewModel = useAcceptTerms(existing); // the only logic the screen knows
  const router = useRouter();

  return (
    <LegalSheet
      version={vm.legal.versionLabel}
      privacy={vm.legal.privacy}
      terms={vm.legal.terms}
      hint="Lee todo para poder aceptar."
      onReachEnd={vm.markReachedEnd}
      fullScreen={vm.renewal}
      notice={vm.renewal ? <Note>Cambiamos la política o los términos. Léelos y acepta para seguir.</Note> : undefined}
      afterEnd={vm.reachedEnd ? <Text style={styles.endText}>Llegaste al final.</Text> : undefined}
      pinned={
        vm.renewal && !vm.error ? undefined : (
          <>
            {!vm.renewal && (
              <Checkbox
                label="Guardar una copia en la nube"
                help={
                  vm.cloudCopy
                    ? 'Así no pierdes tus datos si cambias de celular. Puedes quitarla después.'
                    : 'Tus datos se quedan solo en este celular.'
                }
                checked={vm.cloudCopy}
                onChange={vm.setCloudCopy}
              />
            )}
            {vm.error && (
              <View accessibilityRole="alert">
                <Note>{vm.error}</Note>
              </View>
            )}
          </>
        )
      }
      actions={
        <>
          {!vm.renewal && (
            <View style={styles.action}>
              <Button
                kind="secondary"
                size="sheet"
                title="Ahora no"
                onPress={() => {
                  vm.back();
                  // The sheet sits over «Tu porfiria»; without it underneath, that step replaces the sheet.
                  if (router.canGoBack()) router.back();
                  else router.replace('/onboarding/your-porphyria');
                }}
              />
            </View>
          )}
          <View style={styles.action}>
            <Button size="sheet" title={vm.busy ? 'Guardando…' : 'Acepto'} disabled={!vm.canAccept} onPress={vm.accept} />
          </View>
        </>
      }
    />
  );
}

const useStyles = makeStyles(({ type }) => ({
  endText: { ...type.caption, fontFamily: fonts.body, textAlign: 'center', marginTop: 12 },
  action: { flex: 1 },
}));
