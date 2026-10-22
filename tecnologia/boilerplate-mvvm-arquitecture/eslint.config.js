// https://docs.expo.dev/guides/using-eslint/
// MVVM layer rule (ADR-002, docs/03-diseño-de-software/diseño-interno §3):
// app/ (routes) → screens/ (view) → hooks/ (ViewModel) → domain/ (pure) ← data/ (the only door to storage).
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

const STORAGE = ['@react-native-firebase/*', 'react-native-mmkv', 'firebase', 'firebase/*'];
const UI = ['react', 'react-native', 'react-native-*', 'expo', 'expo-*', '@expo/*'];

module.exports = defineConfig([
  expoConfig,
  { ignores: ['dist/*', '.expo/*'] },
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/**/*.test.{ts,tsx}'],
    rules: {
      'import/no-restricted-paths': [
        'error',
        {
          basePath: __dirname,
          zones: [
            { target: './src/screens', from: ['./src/domain', './src/data'], message: 'A screen knows only its ViewModel (ADR-002).' },
            { target: './src/domain', from: ['./src/app', './src/screens', './src/components', './src/hooks', './src/data'], message: 'domain/ is pure.' },
            { target: './src/data', from: ['./src/app', './src/screens', './src/components', './src/hooks'], message: 'data/ knows nothing above it.' },
            { target: ['./src/screens', './src/components', './src/hooks', './src/data', './src/domain'], from: './src/app', message: 'Nothing imports a route.' },
            // Only the composition root may know the concrete repositories.
            {
              target: './src/hooks',
              from: './src/data',
              except: ['./repositories/day-repository.ts', './repositories/content-repository.ts', './repositories/own-field-repository.ts', './repositories/profile-repository.ts'],
              message: 'ViewModels get repository interfaces by injection (hooks/repositories.ts).',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/hooks/repositories-provider.tsx'],
    rules: { 'import/no-restricted-paths': 'off' },
  },
  {
    files: ['src/domain/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [{ group: [...UI, ...STORAGE], message: 'domain/ is pure.' }] }],
    },
  },
  {
    files: ['src/hooks/**/*.{ts,tsx}', 'src/screens/**/*.{ts,tsx}'],
    ignores: ['src/hooks/repositories-provider.tsx', 'src/**/*.test.{ts,tsx}'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [{ group: STORAGE, message: 'Storage is reached only through data/.' }] }],
    },
  },
]);
