import { fireEvent, render, screen } from '@testing-library/react-native';
import { ServicesProvider } from '@/platform/services';
import { createMemoryServices } from '@/platform/services.memory';
import { LogScreen } from './log-screen';

describe('LogScreen', () => {
  it('renders the fields of the type and saves the day on the phone', async () => {
    await render(
      <ServicesProvider services={createMemoryServices({ type: 'AIP' })}>
        <LogScreen date="2026-10-22" />
      </ServicesProvider>,
    );
    expect(screen.getByText('Dolor abdominal')).toBeTruthy();
    expect(screen.getByText('Sin registrar')).toBeTruthy();

    await fireEvent.press(screen.getByLabelText('Dolor abdominal 4'));
    expect(screen.getByText('Sin guardar')).toBeTruthy();

    await fireEvent.press(screen.getByText('Guardar'));
    expect(screen.getByText(/Guardado en el teléfono/)).toBeTruthy();
  });
});
