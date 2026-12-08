import { fireEvent, render, screen } from '@testing-library/react-native';
import { HourStrip } from './todays-light-screen';

// The strip alone: dragging or tapping picks the hour under the finger, and screen readers adjust it.
function strip() {
  const vm = {
    hours: Array.from({ length: 24 }, () => 'low' as const),
    hour: 11,
    now: 11 / 24,
    detail: { label: '11:00 · ahora', level: 'low' as const, levelText: 'Bajo', uv: 1, extra: null },
    setHour: jest.fn(),
    nextHour: jest.fn(),
    previousHour: jest.fn(),
  };
  return vm;
}

describe('hour strip', () => {
  it('is adjustable for screen readers, one hour at a time', async () => {
    const vm = strip();
    await render(<HourStrip vm={vm} />);
    const area = screen.getByTestId('hour-strip');
    expect(area.props.accessibilityRole).toBe('adjustable');
    expect(area.props.accessibilityValue).toEqual({ text: '11:00 · ahora, índice UV 1, Bajo' });
    await fireEvent(area, 'accessibilityAction', { nativeEvent: { actionName: 'increment' } });
    await fireEvent(area, 'accessibilityAction', { nativeEvent: { actionName: 'decrement' } });
    expect(vm.nextHour).toHaveBeenCalledTimes(1);
    expect(vm.previousHour).toHaveBeenCalledTimes(1);
  });
  it('a touch and a drag pick the hour under the finger', async () => {
    const vm = strip();
    await render(<HourStrip vm={vm} />);
    const area = screen.getByTestId('hour-strip');
    await fireEvent(area, 'layout', { nativeEvent: { layout: { width: 240, height: 48, x: 0, y: 0 } } });
    await fireEvent(area, 'responderGrant', { nativeEvent: { locationX: 131 } });
    expect(vm.setHour).toHaveBeenLastCalledWith(13);
    await fireEvent(area, 'responderMove', { nativeEvent: { locationX: 20 } });
    expect(vm.setHour).toHaveBeenLastCalledWith(2);
  });

});
