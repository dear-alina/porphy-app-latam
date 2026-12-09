import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold } from '@expo-google-fonts/inter';
import { JosefinSans_600SemiBold, JosefinSans_700Bold } from '@expo-google-fonts/josefin-sans';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import { Platform, Text } from 'react-native';
import { useProfileState } from '@/features/access-profile';
import { useSignedIn } from '@/features/sign-in';
import { ServicesProvider } from '@/platform/services';
import { useServices, type Services } from '@/platform/use-services';
import { makeStyles, ThemeProvider, useTheme } from '@/shared/ui/theme';

// Without the phone's store (web, Expo Go, a build without Firebase) the app runs on the in-memory
// doubles, and says so: nothing written here survives closing the app.
function DemoNotice() {
  const styles = useStyles();
  const { mode } = useServices();
  if (mode !== 'demo') return null;
  return <Text style={styles.demo}>Modo de demostración: los datos no se guardan al cerrar la app.</Text>;
}

// The policy and terms open from the bottom, as the prototype's sheet.
const SHEET = { presentation: 'formSheet' as const, sheetAllowedDetents: [0.9], sheetCornerRadius: 16, sheetGrabberVisible: true, headerShown: false };

// Four states decide what can be reached: no session → sign-in; a session without a profile →
// onboarding; a profile with older terms → accept the new ones; everything done → the app.
export function RootNavigator() {
  const { colors } = useTheme();
  const signedIn = useSignedIn();
  const { session } = useServices();
  const profile = useProfileState(signedIn ? (session.current()?.uid ?? null) : null);

  // Always the Stack, even while the profile loads: replacing it with a spinner would lose the link that
  // opened the app. While loading, no protected group is open and `index` waits before redirecting.
  return (
    <Stack screenOptions={{ contentStyle: { backgroundColor: colors.surface } }}>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Protected guard={signedIn && profile.status === 'ready'}>
        <Stack.Screen name="(app)" options={{ headerShown: false }} />
        <Stack.Screen name="light" options={{ headerShown: false }} />
      </Stack.Protected>
      <Stack.Protected guard={signedIn && profile.status === 'missing'}>
        <Stack.Screen name="onboarding/index" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding/about-you" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding/your-porphyria" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding/terms" options={SHEET} />
      </Stack.Protected>
      <Stack.Protected guard={signedIn && profile.status === 'terms-outdated'}>
        <Stack.Screen name="renew-terms" options={{ headerShown: false }} />
      </Stack.Protected>
      <Stack.Protected guard={!signedIn}>
        <Stack.Screen name="sign-in" options={{ headerShown: false }} />
        <Stack.Screen name="sign-in-complete" options={{ headerShown: false }} />
      </Stack.Protected>
      <Stack.Screen name="legal" options={SHEET} />
    </Stack>
  );
}

const FONTS = { Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold, JosefinSans_600SemiBold, JosefinSans_700Bold };
// On Android and iOS the typefaces are embedded in the build (expo-font plugin in app.config.ts). Only the
// web demo loads them at runtime, without blocking.
const useWebFonts = Platform.OS === 'web' ? () => useFonts(FONTS) : () => undefined;

// The navigator must exist on the very first render, or Expo Router loses the link that opened the app
// (bug of 03-12-2026, a cold start from the email link): nothing here waits before rendering it.
// The light or dark mode from «Apariencia», kept on the phone (RF-37). The status bar follows it.
export function ServicesThemeProvider({ children }: { children: ReactNode }) {
  const { keyValue } = useServices();
  return <ThemeProvider keyValue={keyValue}>{children}</ThemeProvider>;
}

function ThemedStatusBar() {
  const { scheme } = useTheme();
  return <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />;
}

export function AppShell({ services }: { services?: Services }) {
  useWebFonts();
  return (
    <ServicesProvider services={services}>
      <ServicesThemeProvider>
        <ThemedStatusBar />
        <DemoNotice />
        <RootNavigator />
      </ServicesThemeProvider>
    </ServicesProvider>
  );
}

export default function RootLayout() {
  return <AppShell />;
}

const useStyles = makeStyles(({ colors, type }) => ({
  demo: { ...type.caption, backgroundColor: colors.soft, color: colors.text2, padding: 8, textAlign: 'center' },
}));
