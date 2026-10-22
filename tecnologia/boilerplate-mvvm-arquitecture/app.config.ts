import fs from 'node:fs';
import type { ExpoConfig } from 'expo/config';

// Firebase files are never versioned (public repo). Put them next to this file, or point
// to them with these variables, and the app switches from the in-memory doubles to Firestore.
const googleServicesFile = process.env.GOOGLE_SERVICES_JSON ?? './google-services.json';
const googleServicesPlist = process.env.GOOGLE_SERVICES_PLIST ?? './GoogleService-Info.plist';
const firebaseConfigured = fs.existsSync(googleServicesFile) && fs.existsSync(googleServicesPlist);

const config: ExpoConfig = {
  name: 'PorphyApp',
  slug: 'porphyapp-boilerplate-mvvm',
  scheme: 'porphyapp',
  version: '0.1.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'light',
  ios: {
    bundleIdentifier: 'lat.porphyria.porphyapp.dev',
    supportsTablet: false,
    ...(firebaseConfigured && { googleServicesFile: googleServicesPlist }),
  },
  android: {
    package: 'lat.porphyria.porphyapp.dev',
    adaptiveIcon: {
      backgroundColor: '#FFFFFF',
      foregroundImage: './assets/android-icon-foreground.png',
      backgroundImage: './assets/android-icon-background.png',
      monochromeImage: './assets/android-icon-monochrome.png',
    },
    ...(firebaseConfigured && { googleServicesFile }),
  },
  web: { favicon: './assets/favicon.png' },
  plugins: [
    'expo-router',
    'expo-status-bar',
    // React Native Firebase needs static frameworks on iOS.
    ['expo-build-properties', { ios: { useFrameworks: 'static' } }],
    ...(firebaseConfigured ? ['@react-native-firebase/app'] : []),
  ],
  experiments: { typedRoutes: true },
  extra: { firebaseConfigured },
};

export default config;
