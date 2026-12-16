import { act, fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { ServicesProvider } from '@/platform/services';
import { createMemoryServices, type MemoryServices } from '@/platform/services.memory';
import { createMemoryWidgetBridge } from '@/platform/widget-bridge.memory';
import { HOME_INVITE_KEY } from './use-widget-invite';
import { WidgetHomeInvite, WidgetProfileRow, WidgetRewardInvite } from './widget-invite';
import { WidgetScreen } from './widget-screen';

const mockPush = jest.fn();
jest.mock('expo-router', () => ({ useRouter: () => ({ push: mockPush, back: jest.fn(), replace: jest.fn(), canGoBack: () => true }) }));

const setup = (opts: { supported?: boolean; placed?: boolean } = {}) => createMemoryServices({ type: 'AIP', widget: createMemoryWidgetBridge({ supported: true, ...opts }) });
const show = async (services: MemoryServices, el: ReactElement) => render(<ServicesProvider services={services}>{el}</ServicesProvider>);

describe('the person learns the widget exists (spec log-widget)', () => {
  it('Home, once: «Ahora no» keeps it away for good', async () => {
    const services = setup();
    await show(services, <WidgetHomeInvite />);
    expect(await screen.findByText('Porphy en tu pantalla')).toBeTruthy();
    expect(screen.getByText('Registra tu día con un toque, sin abrir la app.')).toBeTruthy();
    await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Ahora no' })));
    expect(screen.queryByText('Porphy en tu pantalla')).toBeNull();
    expect(services.keyValue.get(HOME_INVITE_KEY)).toBe(true);
    await show(services, <WidgetHomeInvite />);
    expect(screen.queryByText('Porphy en tu pantalla')).toBeNull();
  });

  it('«Añadir a mi pantalla» asks Android to place it, and the notice does not come back', async () => {
    const services = setup();
    await show(services, <WidgetHomeInvite />);
    await act(async () => fireEvent.press(await screen.findByRole('button', { name: 'Añadir a mi pantalla' })));
    expect(services.widget.pins).toBe(1);
    expect(screen.queryByText('Porphy en tu pantalla')).toBeNull();
  });

  it.each([
    ['already placed', { placed: true }],
    ['a phone without the widget', { supported: false }],
  ])('nothing with %s', async (_, opts) => {
    await show(setup(opts), <WidgetHomeInvite />);
    await act(async () => {});
    expect(screen.queryByText('Porphy en tu pantalla')).toBeNull();
  });

  it('nothing with the widget turned off in the configuration', async () => {
    const services = setup();
    services.localDb.seed('app-config/current', { features: { widget: false } });
    await show(services, <WidgetHomeInvite />);
    await act(async () => {});
    expect(screen.queryByText('Porphy en tu pantalla')).toBeNull();
  });

  it('the first day’s sheet: «¿Mañana con un toque?»', async () => {
    await show(setup(), <WidgetRewardInvite />);
    expect(await screen.findByText('¿Mañana con un toque?')).toBeTruthy();
    expect(screen.getByText('Pon a Porphy en tu pantalla y registra tu día sin ingresar la app.')).toBeTruthy();
  });

  it('Perfil › «Widget de Porphy» opens «Porphy en tu pantalla», with both sizes and the button', async () => {
    const services = setup();
    await show(services, <WidgetProfileRow />);
    await act(async () => fireEvent.press(await screen.findByRole('button', { name: 'Widget de Porphy' })));
    expect(mockPush).toHaveBeenCalledWith('/widget');
    await show(services, <WidgetScreen />);
    expect(screen.getAllByLabelText(/^Widget de Porphy: 0 días registrados/)).toHaveLength(2);
    expect(screen.getByText('Tócalo y se abre la pantalla de registro del día. Muestra la cantidad de días registrados.')).toBeTruthy();
    expect(screen.getByText('También: mantén presionada la pantalla de inicio › Widgets › PorphyApp.')).toBeTruthy();
    await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Añadir a mi pantalla' })));
    expect(services.widget.pins).toBe(1);
  });

  it('placed, the screen says so instead of the button', async () => {
    await show(setup({ placed: true }), <WidgetScreen />);
    expect(await screen.findByText('Ya está en tu pantalla.')).toBeTruthy();
  });
});
