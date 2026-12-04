import { act, fireEvent, render, screen } from '@testing-library/react-native';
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
    expect(screen.getByText('Guardado en el celular · se sube con conexión')).toBeTruthy();
  });

  it('without the copy in the cloud it says the day is on the phone, and nothing about uploading', async () => {
    await render(
      <ServicesProvider services={createMemoryServices({ type: 'AIP', syncEnabled: false })}>
        <LogScreen date="2026-10-22" />
      </ServicesProvider>,
    );
    await fireEvent.press(screen.getByLabelText('Dolor abdominal 4'));
    await fireEvent.press(screen.getByText('Guardar'));
    expect(screen.getByText('Guardado en el celular')).toBeTruthy();
    expect(screen.queryByText(/se sube|Subido/)).toBeNull();
  });

  it('a rejected day offers to try again', async () => {
    const services = createMemoryServices({ type: 'AIP' });
    await render(
      <ServicesProvider services={services}>
        <LogScreen date="2026-10-22" />
      </ServicesProvider>,
    );
    await fireEvent.press(screen.getByLabelText('Dolor abdominal 4'));
    await fireEvent.press(screen.getByText('Guardar'));
    services.localDb.rejectNext();
    await act(() => services.localDb.goOnline());
    expect(screen.getByText('No se pudo subir')).toBeTruthy();
    expect(screen.getByText('Intentar otra vez')).toBeTruthy();
  });
});
