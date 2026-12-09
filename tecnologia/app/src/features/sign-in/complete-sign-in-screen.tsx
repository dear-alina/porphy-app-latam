import { useRouter } from 'expo-router';
import { ActivityIndicator, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Note, Question, TextField } from '@/shared/ui/form';
import { Porphy } from '@/shared/ui/porphy';
import { makeStyles, sizes, useTheme } from '@/shared/ui/theme';
import { useCompleteSignIn } from './use-complete-sign-in';

// Where the email link lands. While Firebase confirms it, Porphy and «Entrando…»; once signed in, the
// root layout takes the person to onboarding by itself, with no button (spec sign-in).
export function CompleteSignInScreen({ fallbackLink }: { fallbackLink: string }) {
  const styles = useStyles();
  const { colors, type } = useTheme();
  const vm = useCompleteSignIn(fallbackLink); // the only logic the screen knows
  const router = useRouter();
  const newLink = () => router.replace('/sign-in');

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Porphy height={vm.step === 'working' ? 150 : 110} />

        {vm.step === 'working' && (
          <View style={styles.center} accessibilityLiveRegion="polite">
            <Text accessibilityRole="header" style={type.screenTitle}>
              Entrando…
            </Text>
            <ActivityIndicator color={colors.primary} style={styles.spinner} />
          </View>
        )}

        {vm.step === 'needsEmail' && (
          <View style={styles.block}>
            <Text accessibilityRole="header" style={[type.screenTitle, styles.centerText]}>
              Falta un paso
            </Text>
            <Text style={[type.subtitle, styles.centerText]}>Escribe el correo donde te llegó el enlace.</Text>
            <Question required>Tu correo</Question>
            <TextField
              label="Tu correo"
              value={vm.email}
              onChangeText={vm.setEmail}
              onSubmitEditing={vm.confirmEmail}
              inputMode="email"
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              autoCorrect={false}
              textContentType="emailAddress"
              returnKeyType="go"
              placeholder="nombre@correo.com"
            />
            {vm.error && <Note>{vm.error}</Note>}
            <Button title="Entrar" onPress={vm.confirmEmail} />
          </View>
        )}

        {vm.step === 'failed' && (
          <View style={styles.block}>
            <Text accessibilityRole="header" style={[type.screenTitle, styles.centerText]}>
              No pudimos entrar
            </Text>
            {vm.error && (
              <View accessibilityRole="alert">
                <Note>{vm.error}</Note>
              </View>
            )}
            {!vm.expired && <Button title="Intentarlo otra vez" onPress={vm.retry} />}
            <Button kind={vm.expired ? 'primary' : 'secondary'} title="Pedir un enlace nuevo" onPress={newLink} />
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  screen: { flex: 1, backgroundColor: colors.surface },
  content: { flexGrow: 1, justifyContent: 'center', padding: sizes.screenPadding, gap: 24 },
  center: { alignItems: 'center', gap: 8 },
  centerText: { textAlign: 'center' },
  spinner: { marginTop: 8 },
  block: { gap: 12 },
}));
