import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Pressable, Text } from 'react-native';
import { createMemoryKeyValue } from '@/platform/key-value.memory';
import { APPEARANCE_KEY, resolveScheme, ThemeProvider, useAppearance, useTheme } from './theme';

let mockSystem: 'light' | 'dark' | null = 'light';
jest.mock('react-native/Libraries/Utilities/useColorScheme', () => ({ __esModule: true, default: () => mockSystem }));

function Probe() {
  const theme = useTheme();
  const [appearance, setAppearance] = useAppearance();
  return (
    <>
      <Text>{`${appearance}:${theme.scheme}:${theme.colors.surface}`}</Text>
      <Pressable accessibilityRole="button" onPress={() => setAppearance('dark')}>
        <Text>Oscuro</Text>
      </Pressable>
    </>
  );
}

describe('resolveScheme', () => {
  it('«Sistema» follows the phone; «Claro» and «Oscuro» win', () => {
    expect(resolveScheme('system', 'dark')).toBe('dark');
    expect(resolveScheme('system', 'light')).toBe('light');
    expect(resolveScheme('system', null)).toBe('light');
    expect(resolveScheme('light', 'dark')).toBe('light');
    expect(resolveScheme('dark', 'light')).toBe('dark');
  });
});

describe('ThemeProvider', () => {
  it('the first time it is «Sistema» and follows the phone in dark', async () => {
    mockSystem = 'dark';
    await render(
      <ThemeProvider keyValue={createMemoryKeyValue()}>
        <Probe />
      </ThemeProvider>,
    );
    expect(screen.getByText('system:dark:#14121F')).toBeTruthy();
  });

  it('a fixed choice wins over the phone, changes at once and is kept', async () => {
    mockSystem = 'light';
    const keyValue = createMemoryKeyValue();
    const first = await render(
      <ThemeProvider keyValue={keyValue}>
        <Probe />
      </ThemeProvider>,
    );
    expect(screen.getByText('system:light:#FFFFFF')).toBeTruthy();
    await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Oscuro' })));
    expect(screen.getByText('dark:dark:#14121F')).toBeTruthy();
    expect(keyValue.get(APPEARANCE_KEY)).toBe('dark');
    await act(async () => first.unmount());

    await render(
      <ThemeProvider keyValue={keyValue}>
        <Probe />
      </ThemeProvider>,
    );
    expect(screen.getByText('dark:dark:#14121F')).toBeTruthy();
  });
});
