import { fireEvent, render, screen } from '@testing-library/react-native';
import { createMemoryDayRepository } from '@/data/repositories/day-repository.memory';
import { RepositoriesProvider } from '@/hooks/repositories-provider';
import { LogScreen } from './log-screen';

describe('LogScreen', () => {
  it('renders the fields of the type and saves the day', async () => {
    await render(
      <RepositoriesProvider uid="synthetic" native={false} override={{ days: createMemoryDayRepository() }}>
        <LogScreen date="2026-10-22" />
      </RepositoriesProvider>,
    );
    expect(screen.getByText('Dolor abdominal')).toBeTruthy();
    expect(screen.getByText('Sin registrar')).toBeTruthy();

    await fireEvent.press(screen.getByLabelText('Dolor abdominal 4'));
    expect(screen.getByText('Cambios sin guardar')).toBeTruthy();

    await fireEvent.press(screen.getByText('Guardar'));
    expect(screen.getByText(/Guardado/)).toBeTruthy();
  });
});
