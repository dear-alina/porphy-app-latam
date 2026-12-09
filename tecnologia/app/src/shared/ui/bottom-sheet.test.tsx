import { fireEvent, render, screen } from '@testing-library/react-native';
import { useState } from 'react';
import { Pressable, Text } from 'react-native';
import { BottomSheet, SheetButton } from './bottom-sheet';
import { Snackbar } from './snackbar';

function Harness() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Pressable accessibilityRole="button" onPress={() => setOpen(true)}>
        <Text>Abrir</Text>
      </Pressable>
      <BottomSheet visible={open} onClose={() => setOpen(false)} title="Añadir un síntoma" footer={<SheetButton title="Cancelar" kind="secondary" onPress={() => setOpen(false)} />}>
        <Text>Contenido</Text>
      </BottomSheet>
    </>
  );
}

describe('BottomSheet', () => {
  it('opens with its title, and «Cancelar» closes it', async () => {
    await render(<Harness />);
    expect(screen.queryByText('Contenido')).toBeNull();
    await fireEvent.press(screen.getByText('Abrir'));
    expect(screen.getByText('Añadir un síntoma')).toBeTruthy();
    await fireEvent.press(screen.getByText('Cancelar'));
    expect(screen.queryByText('Contenido')).toBeNull();
  });

  it('a snackbar shows its text, and nothing without one', async () => {
    const { rerender } = await render(<Snackbar message={null} />);
    expect(screen.toJSON()).toBeNull();
    await rerender(<Snackbar message="Nombre cambiado. Lo anotado se queda." />);
    expect(screen.getByText('Nombre cambiado. Lo anotado se queda.')).toBeTruthy();
  });
});
