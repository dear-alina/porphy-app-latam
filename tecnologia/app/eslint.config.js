// https://docs.expo.dev/guides/using-eslint/
// MVVM by feature (ADR-002, docs/03-diseño-de-software/diseño-interno §3):
// app/ (routes) → features/<name>/ (screen → ViewModel → rules and stores) → platform/ contracts ← adapters.
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

const STORAGE = [
  '@react-native-firebase/*',
  '@react-native-google-signin/*',
  'react-native-mmkv',
  'firebase',
  'firebase/*',
  'expo-notifications',
  'expo-crypto',
  'expo-location',
  'expo-camera',
  'expo-file-system',
  'expo-print',
  'expo-sharing',
  'expo-mail-composer',
  'expo-web-browser',
  'expo-video',
  'expo-application',
  'react-native-android-widget',
];
const UI = ['react', 'react-native', 'react-native-*', 'expo', 'expo-*', '@expo/*'];
// Adapters and the composition root are named `<contract>.<technology>` or `services`; contracts have no dot.
const ADAPTERS = ['@/platform/*.*', '@/platform/services'];
const TESTS = ['src/**/*.test.{ts,tsx}'];

module.exports = defineConfig([
  expoConfig,
  { ignores: ['dist/*', '.expo/*'] },
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: TESTS,
    rules: {
      'import/no-restricted-paths': [
        'error',
        {
          basePath: __dirname,
          zones: [
            // 6. Nothing imports a route.
            { target: ['./src/features', './src/shared', './src/platform'], from: './src/app', message: 'Nothing imports a route.' },
            // Shared code and the platform know nothing about features.
            { target: ['./src/shared', './src/platform'], from: './src/features', message: 'shared/ and platform/ know nothing about features.' },
            { target: './src/shared/domain', from: ['./src/shared/ui', './src/platform'], message: 'shared/domain is pure.' },
          ],
        },
      ],
    },
  },
  // 5. Only the adapters in platform/ import native SDKs.
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: [
      ...TESTS,
      'src/platform/*.firestore.ts',
      'src/platform/*.firebase.ts',
      'src/platform/*.mmkv.ts',
      'src/platform/*.expo.ts',
      'src/platform/*.expo.tsx',
      'src/platform/*.android.ts',
      'src/platform/*.android.tsx',
      'src/platform/services.tsx',
    ],
    rules: {
      'no-restricted-imports': ['error', { patterns: [{ group: STORAGE, message: 'Only the adapters in platform/ import native SDKs.' }] }],
    },
  },
  // 2 and 4. Features use platform contracts (never adapters) and other features only through their index.ts.
  {
    files: ['src/features/**/*.ts'],
    ignores: TESTS,
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            { group: STORAGE, message: 'Only the adapters in platform/ import native SDKs.' },
            { group: ADAPTERS, message: 'Features get platform contracts by injection (useServices), never adapters.' },
            { group: ['@/features/*/*', '../*'], message: 'Another feature is used only through its index.ts.' },
          ],
        },
      ],
    },
  },
  // 1. A screen knows only its ViewModel and shared/ui.
  {
    files: ['src/features/**/*.tsx'],
    ignores: TESTS,
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            { group: STORAGE, message: 'Only the adapters in platform/ import native SDKs.' },
            { group: ['@/platform/*', '@/shared/domain/*', '@/features/*', '../*'], message: 'A screen knows only its ViewModel and shared/ui.' },
            { group: ['./*-store', './daily-entry', './day-level', './log-layout', './save-status'], message: 'A screen knows only its ViewModel and shared/ui.' },
          ],
        },
      ],
    },
  },
  // 3. Rules are pure: the feature's rule files and shared/domain import no React, Expo, Firebase or platform.
  {
    files: ['src/shared/domain/**/*.ts', 'src/features/**/*.ts'],
    ignores: [...TESTS, 'src/features/**/use-*.ts', 'src/features/**/*-store.ts', 'src/features/**/index.ts'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [{ group: [...UI, ...STORAGE, '@/platform/*', '@/features/*', '../*'], message: 'Rules are pure functions.' }] }],
    },
  },
]);
