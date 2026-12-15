import fs from 'node:fs';
import type { ExpoConfig } from 'expo/config';

const APP_ID = 'lat.porphyria.porphyapp.dev';

const FONT_FILES = [
  'inter/400Regular/Inter_400Regular',
  'inter/500Medium/Inter_500Medium',
  'inter/600SemiBold/Inter_600SemiBold',
  'inter/700Bold/Inter_700Bold',
  'josefin-sans/600SemiBold/JosefinSans_600SemiBold',
  'josefin-sans/700Bold/JosefinSans_700Bold',
].map((f) => `./node_modules/@expo-google-fonts/${f}.ttf`);
const EAS_PROJECT_ID = 'd89ca18b-44cb-464d-a8e2-47e5085e3c99';

// Firebase files are never versioned (public repo). Put them next to this file, or point
// to them with these variables. Each platform switches from the in-memory doubles to Firestore
// on its own: a build for a platform without its file stays in demo mode.
export const SERVICES_URL = 'https://luz-85337706571.southamerica-west1.run.app';
const googleServicesFile = process.env.GOOGLE_SERVICES_JSON ?? './google-services.json';
const googleServicesPlist = process.env.GOOGLE_SERVICES_PLIST ?? './GoogleService-Info.plist';
const firebaseConfigured = {
  android: fs.existsSync(googleServicesFile),
  ios: fs.existsSync(googleServicesPlist),
};

type GoogleServices = {
  project_info: { project_id: string };
  client: { client_info: { android_client_info: { package_name: string } }; oauth_client?: { client_id: string; client_type: number }[] }[];
};

// Sign-in settings come from google-services.json, so nothing project-specific is written here:
// the email link opens on the project's default Hosting domain, and Google needs the web client id
// (oauth client of type 3) to hand Firebase an ID token.
function readAuthConfig() {
  if (!firebaseConfigured.android) return undefined;
  const json = JSON.parse(fs.readFileSync(googleServicesFile, 'utf8')) as GoogleServices;
  const client = json.client.find((c) => c.client_info.android_client_info.package_name === APP_ID);
  const webClientId = client?.oauth_client?.find((o) => o.client_type === 3)?.client_id;
  if (!webClientId) throw new Error(`google-services.json has no web OAuth client for ${APP_ID}: enable Google sign-in in Firebase and download it again.`);
  return { linkHost: `${json.project_info.project_id}.firebaseapp.com`, webClientId, androidPackage: APP_ID };
}
const auth = readAuthConfig();

const config: ExpoConfig = {
  name: 'PorphyApp',
  slug: 'porphyapp-latam',
  // EAS project of PorphyApp LATAM (owner decision 02-12-2026: its own Expo organization, not UPA's).
  owner: 'alina-devs-team',
  scheme: 'porphyapp',
  version: '0.1.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  // Light, dark or the phone's choice, from «Apariencia» (RF-37). The native views follow the phone.
  userInterfaceStyle: 'automatic',
  ios: {
    bundleIdentifier: APP_ID,
    supportsTablet: false,
    ...(firebaseConfigured.ios && { googleServicesFile: googleServicesPlist }),
  },
  android: {
    package: APP_ID,
    adaptiveIcon: {
      backgroundColor: '#FFFFFF',
      foregroundImage: './assets/android-icon-foreground.png',
      backgroundImage: './assets/android-icon-background.png',
      monochromeImage: './assets/android-icon-monochrome.png',
    },
    ...(firebaseConfigured.android && { googleServicesFile }),
    // Approximate location only (ADR-005): expo-location's library manifest also declares FINE, removed here.
    // Reminders are dated notifications, never exact alarms (decision 7 of v1-resto-de-pantallas): Android may
    // delay them a few minutes in battery saving, and the app asks for no SCHEDULE_EXACT_ALARM.
    blockedPermissions: ['android.permission.ACCESS_FINE_LOCATION', 'android.permission.SCHEDULE_EXACT_ALARM', 'android.permission.USE_EXACT_ALARM'],
    // The email sign-in link opens the app, not the browser (App Links; needs the SHA-256 in Firebase).
    ...(auth && {
      intentFilters: [
        {
          action: 'VIEW',
          autoVerify: true,
          data: [{ scheme: 'https', host: auth.linkHost, pathPrefix: '/__/auth/links' }],
          category: ['BROWSABLE', 'DEFAULT'],
        },
      ],
    }),
  },
  web: { favicon: './assets/favicon.png' },
  plugins: [
    'expo-router',
    'expo-status-bar',
    // The prototype's look. Inter and Josefin Sans are embedded in the APK, so they exist from the first
    // frame: loading them at runtime made Android measure buttons with the system font and clip them
    // («Reenviar el…», 03-12-2026). The family names are the file names, as theme.ts uses them.
    ['expo-font', { fonts: FONT_FILES }],
    'expo-image',
    // Photos of the skin inside the app (RF-22): camera only, no microphone, and nothing to the gallery.
    [
      'expo-camera',
      {
        cameraPermission: 'Para tomar fotos de tu piel dentro de la app. No van a tu galería.',
        microphonePermission: false,
        recordAudioAndroid: false,
      },
    ],
    // Today's light for the person's zone (RF-24). No background location, motion or precise location.
    [
      'expo-location',
      {
        locationWhenInUsePermission: 'Para mostrar la luz de tu zona. Solo usamos tu ubicación aproximada.',
        locationAlwaysAndWhenInUsePermission: false,
        locationAlwaysPermission: false,
        motionUsagePermission: false,
        locationFullAccuracyPermission: false,
        isIosReducedAccuracyByDefault: true,
      },
    ],
    // React Native Firebase needs static frameworks on iOS. On Android, Kotlin 2.3 instead of SDK 58's 2.2:
    // the Firebase BoM 35 ships firebase-auth 25 compiled with Kotlin 2.4, which a 2.2 compiler cannot read.
    ['expo-build-properties', { ios: { useFrameworks: 'static' }, android: { kotlinVersion: '2.3.21' } }],
    ...(firebaseConfigured.android || firebaseConfigured.ios ? ['@react-native-firebase/app', '@react-native-firebase/auth'] : []),
    ...(firebaseConfigured.android ? ['@react-native-google-signin/google-signin'] : []),
    // Local reminders (RF-25, RF-35): they work without connection and never name the porphyria. Android 13+
    // asks for POST_NOTIFICATIONS the first time «Mis avisos» is used.
    ['expo-notifications', { icon: './assets/android-icon-monochrome.png', color: '#3D2E7C' }],
    // The card's PDF and mail (RF-46), the export (RF-28), porfiria.lat inside the app (RF-33) and the video of the
    // type (RF-44).
    'expo-sharing',
    'expo-mail-composer',
    'expo-web-browser',
    ['expo-video', { supportsBackgroundPlayback: false, supportsPictureInPicture: false }],
    // The log widget (RF-50, decision 13): 2×2 and 4×2, redrawn every 30 minutes so the day changes on its own.
    [
      'react-native-android-widget',
      {
        fonts: ['./node_modules/@expo-google-fonts/inter/600SemiBold/Inter_600SemiBold.ttf', './node_modules/@expo-google-fonts/josefin-sans/700Bold/JosefinSans_700Bold.ttf'],
        widgets: [
          {
            name: 'LogSmall',
            label: 'Mi registro',
            description: 'Registra tu día con un toque.',
            minWidth: '110dp',
            minHeight: '110dp',
            targetCellWidth: 2,
            targetCellHeight: 2,
            previewImage: './assets/widget/log-small-preview.png',
            updatePeriodMillis: 30 * 60 * 1000,
          },
          {
            name: 'LogWide',
            label: 'Mi registro',
            description: 'Registra tu día con un toque.',
            minWidth: '250dp',
            minHeight: '110dp',
            targetCellWidth: 4,
            targetCellHeight: 2,
            previewImage: './assets/widget/log-wide-preview.png',
            updatePeriodMillis: 30 * 60 * 1000,
          },
        ],
      },
    ],
  ],
  experiments: { typedRoutes: true },
  // Over-the-air updates (EAS Update). The fingerprint policy ties each update to the native code of
  // the APK it was built for: a JS-only change reaches the installed APK, a native change needs a build.
  runtimeVersion: { policy: 'fingerprint' },
  updates: { url: `https://u.expo.dev/${EAS_PROJECT_ID}` },
  // EAS project @alina-devs-team/porphyapp-latam. servicesUrl: our REST services on Cloud Run (GET /v1/luz), from the
  // EAS variable PORPHY_SERVICES_URL or, without it (the development server reads this file on the computer), the
  // project's own address. It is not secret: every call needs the session (decision 21 of v1-resto-de-pantallas).
  extra: { firebaseConfigured, auth, servicesUrl: process.env.PORPHY_SERVICES_URL || SERVICES_URL, eas: { projectId: EAS_PROJECT_ID } },
};

export default config;
