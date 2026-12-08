import { fireEvent, render, screen } from '@testing-library/react-native';
import { useState } from 'react';
import { Animated, StyleSheet } from 'react-native';
import { HourStrip } from './todays-light-screen';

// The strip alone: dragging or tapping picks the hour under the finger, and screen readers adjust it.
function strip() {
  return {
    hours: Array.from({ length: 24 }, () => 'low' as const),
    hour: 11,
    now: 11 / 24,
    detail: { label: '11 a. m. · ahora', level: 'low' as const, levelText: 'Bajo', uv: 1, cloudLine: null },
    setHour: jest.fn(),
    nextHour: jest.fn(),
    previousHour: jest.fn(),
  };
}

// The strip with a real hour, as the screen gives it.
function LiveStrip() {
  const [hour, setHour] = useState(11);
  return <HourStrip vm={{ ...strip(), hour, setHour }} />;
}

const markX = () => {
  const { transform } = StyleSheet.flatten(screen.getByTestId('hour-mark').props.style) as { transform: { translateX: number }[] };
  return transform[0].translateX;
};

describe('hour strip', () => {
  it('is adjustable for screen readers, one hour at a time', async () => {
    const vm = strip();
    await render(<HourStrip vm={vm} />);
    const area = screen.getByTestId('hour-strip');
    expect(area.props.accessibilityRole).toBe('adjustable');
    expect(area.props.accessibilityValue).toEqual({ text: '11 a. m. · ahora, índice UV 1, Bajo' });
    await fireEvent(area, 'accessibilityAction', { nativeEvent: { actionName: 'increment' } });
    await fireEvent(area, 'accessibilityAction', { nativeEvent: { actionName: 'decrement' } });
    expect(vm.nextHour).toHaveBeenCalledTimes(1);
    expect(vm.previousHour).toHaveBeenCalledTimes(1);
  });

  it('a touch and a drag pick the hour under the finger, only when it changes', async () => {
    const vm = strip();
    await render(<HourStrip vm={vm} />);
    const area = screen.getByTestId('hour-strip');
    await fireEvent(area, 'layout', { nativeEvent: { layout: { width: 240, height: 48, x: 0, y: 0 } } });
    await fireEvent(area, 'responderGrant', { nativeEvent: { locationX: 131 } });
    expect(vm.setHour).toHaveBeenLastCalledWith(13);
    await fireEvent(area, 'responderMove', { nativeEvent: { locationX: 20 } });
    expect(vm.setHour).toHaveBeenLastCalledWith(2);
    await fireEvent(area, 'responderMove', { nativeEvent: { locationX: 115 } }); // 11, the hour it has
    expect(vm.setHour).toHaveBeenCalledTimes(2);
  });

  it('the mark follows the finger with the hour in a bubble, and on release springs to the hour’s center', async () => {
    const spring = jest.spyOn(Animated, 'spring');
    await render(<LiveStrip />);
    const area = screen.getByTestId('hour-strip');
    await fireEvent(area, 'layout', { nativeEvent: { layout: { width: 240, height: 48, x: 0, y: 0 } } });
    await fireEvent(area, 'responderGrant', { nativeEvent: { locationX: 131 } });
    expect(markX()).toBe(131);
    expect(screen.getByTestId('hour-bubble')).toHaveTextContent('1 p. m.');
    spring.mockClear();

    await fireEvent(area, 'responderRelease', { nativeEvent: { locationX: 131 } });
    expect(screen.queryByTestId('hour-bubble')).toBeNull();
    // The center of 1 p. m.: 13.5 / 24 × 240.
    expect(spring).toHaveBeenLastCalledWith(expect.anything(), expect.objectContaining({ toValue: 135, useNativeDriver: true }));
    spring.mockRestore();
  });
});
