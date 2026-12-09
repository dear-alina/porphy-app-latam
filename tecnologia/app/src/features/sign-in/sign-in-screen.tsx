import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { Link } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Note, Question, TextField } from '@/shared/ui/form';
import { GoogleButton } from '@/shared/ui/google-button';
import { Porphy } from '@/shared/ui/porphy';
import { fonts, makeStyles, sizes, useTheme } from '@/shared/ui/theme';
import { useSignIn } from './use-sign-in';

// The prototype's «auth» screen, adapted: Porphy instead of a logo, a real email instead of the demo
// account, and Google only (Android).
export function SignInScreen() {
  const styles = useStyles();
  const { colors, type } = useTheme();
  const vm = useSignIn(); // the only logic the screen knows
  const busy = vm.busy !== null;

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.brand}>
          <Porphy height={132} />
          <Text accessibilityRole="header" style={type.brand}>
            PorphyApp
          </Text>
          <Text style={styles.byline}>de UPA Latinoamérica</Text>
          <Text style={[type.subtitle, styles.tagline]}>Tu acompañante para la porfiria</Text>
        </View>

        {vm.sentTo ? (
          <View style={styles.block}>
            <Text accessibilityRole="header" style={type.sheetTitle}>
              Revisa tu correo
            </Text>
            <Text style={type.body}>
              Abre el enlace que mandamos a <Text style={styles.strong}>{vm.sentTo}</Text>.
            </Text>
            {vm.notice && <Text style={type.hint}>{vm.notice}</Text>}
            <Button kind="secondary" disabled={busy} title={vm.busy === 'link' ? 'Enviando…' : 'Reenviar el enlace'} onPress={vm.resend} />
            <Button kind="text" title="Usar otro correo" onPress={vm.changeEmail} />
          </View>
        ) : (
          <View style={styles.block}>
            <Question>Correo electrónico</Question>
            <TextField
              label="Correo electrónico"
              value={vm.email}
              onChangeText={vm.setEmail}
              onSubmitEditing={vm.sendLink}
              inputMode="email"
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              autoCorrect={false}
              textContentType="emailAddress"
              returnKeyType="send"
              placeholder="nombre@correo.com"
            />
            <Text style={type.hint}>Te enviaremos un enlace para acceder a tu cuenta.</Text>
            <Button
              disabled={busy}
              title={vm.busy === 'link' ? 'Enviando…' : 'Enviarme el enlace'}
              onPress={vm.sendLink}
              icon={<Feather name="mail" size={14} color={colors.onPrimary} />}
            />
          </View>
        )}

        {vm.error && (
          <View accessibilityRole="alert">
            <Note>{vm.error}</Note>
          </View>
        )}

        <View style={styles.divider}>
          <View style={styles.rule} />
          <Text style={type.hint}>o continúa con</Text>
          <View style={styles.rule} />
        </View>

        <View style={styles.block}>
          <GoogleButton disabled={busy} title={vm.busy === 'google' ? 'Abriendo Google…' : 'Continuar con Google'} onPress={vm.continueWithGoogle} />
          <View style={styles.reassure}>
            <MaterialCommunityIcons name="shield-check-outline" size={16} color={colors.muted} />
            <Text style={[type.hint, styles.reassureText]}>Solo utilizamos tu correo electrónico de Google.</Text>
          </View>
        </View>

        <Text style={styles.legal}>
          Al continuar aceptas la{' '}
          <Link href="/legal" style={styles.legalLink}>
            política de privacidad
          </Link>{' '}
          y los{' '}
          <Link href="/legal" style={styles.legalLink}>
            términos
          </Link>
          .
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const useStyles = makeStyles(({ colors, type }) => ({
  screen: { flex: 1, backgroundColor: colors.surface },
  content: { paddingHorizontal: sizes.screenPadding, paddingTop: 28, paddingBottom: 24, gap: 24 },
  brand: { alignItems: 'center', gap: 4 },
  byline: { ...type.caption, letterSpacing: 0.9, textTransform: 'uppercase' },
  tagline: { marginTop: 20, textAlign: 'center' },
  block: { gap: 10 },
  strong: { fontFamily: fonts.bodySemi },
  divider: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rule: { flex: 1, height: 1, backgroundColor: colors.line },
  reassure: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  reassureText: { flexShrink: 1 },
  legal: { ...type.hint, textAlign: 'center' },
  legalLink: { fontFamily: fonts.bodySemi, color: colors.link },
}));
