// Doubles of native libraries that have no JavaScript side in Jest.
// react-native-keyboard-controller ships its own (the Form of shared/ui, decision 16 of v1-resto-de-pantallas).
jest.mock('react-native-keyboard-controller', () => require('react-native-keyboard-controller/jest'));
// Reanimated's own mock loads its real entry point, which asks its JavaScript module for a function it does not have
// in Jest (CSS events); without this, expo-router's test tools silently get an empty Reanimated.
jest.mock('react-native-reanimated/src/initializers', () => ({ initializeReanimatedModule: () => {} }));
