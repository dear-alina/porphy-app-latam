import { act, fireEvent, render, renderHook, screen } from '@testing-library/react-native';
import { readFileSync } from 'fs';
import { useState } from 'react';
import { KeyboardController } from 'react-native-keyboard-controller';
import { createMemoryServices } from '@/platform/services.memory';
import { ServicesContext } from '@/platform/use-services';
import { BirthDateField } from './birth-date-field';
import { TextField } from './form';
import { Dimensions } from 'react-native';
import { Form, KEYBOARD_BAR_HEIGHT, useAdvance, useForm } from './keyboard-form';

// The library's Jest double has no focus events: this one lets a test say where the focus is.
let focusListener: ((e: { current: number; count: number }) => void) | null = null;
jest.mock('react-native-keyboard-controller', () => ({
  ...jest.requireActual('react-native-keyboard-controller/jest'),
  FocusedInputEvents: {
    addListener: (_: string, fn: (e: { current: number; count: number }) => void) => {
      focusListener = fn;
      return { remove: () => (focusListener = null) };
    },
  },
}));

const focusAt = (current: number, count: number) => act(() => focusListener?.({ current, count }));

function Names() {
  const [given, setGiven] = useState('');
  const [family, setFamily] = useState('');
  return (
    <Form>
      <TextField label="Nombres" value={given} onChangeText={setGiven} />
      <TextField label="Apellidos" value={family} onChangeText={setFamily} />
    </Form>
  );
}

beforeEach(() => jest.clearAllMocks());

describe('Rellenar sin volver atrás', () => {
  it('Pasa de Nombres a Apellidos: the key says «Siguiente» and moves the focus on, without closing the keyboard', async () => {
    await render(<Names />);
    const given = screen.getByLabelText('Nombres');
    await act(async () => fireEvent(given, 'focus'));
    await focusAt(0, 2);
    expect(given.props.returnKeyType).toBe('next');
    expect(given.props.submitBehavior).toBe('submit');
    await act(async () => fireEvent(given, 'submitEditing'));
    expect(KeyboardController.setFocusTo).toHaveBeenCalledWith('next');
    expect(KeyboardController.dismiss).not.toHaveBeenCalled();
  });

  it('Último campo: the key says «Listo» and closes the keyboard', async () => {
    await render(<Names />);
    const family = screen.getByLabelText('Apellidos');
    await act(async () => fireEvent(family, 'focus'));
    await focusAt(1, 2);
    expect(family.props.returnKeyType).toBe('done');
    await act(async () => fireEvent(family, 'submitEditing'));
    expect(KeyboardController.dismiss).toHaveBeenCalled();
    expect(KeyboardController.setFocusTo).not.toHaveBeenCalled();
  });

  it('a field outside a Form keeps its own keyboard key', async () => {
    await render(<TextField label="Correo" value="" onChangeText={() => {}} returnKeyType="send" />);
    expect(screen.getByLabelText('Correo').props.returnKeyType).toBe('send');
  });

  const layout = (y: number, height = 56) => ({ nativeEvent: { layout: { x: 0, y, width: 360, height } } }) as never;
  const scrolled = (y: number) => ({ nativeEvent: { contentOffset: { x: 0, y } } }) as never;

  it('Elige y sigue: a single pill moves down to the next question when it is out of view, and focuses a field', async () => {
    const { result } = await renderHook(() => useForm());
    const scrollTo = jest.fn();
    const focus = jest.fn();
    (result.current.scrollRef as { current: unknown }).current = { scrollTo };
    result.current.track.onLayout(layout(0, 600));
    result.current.at('division')(layout(900));
    result.current.advance('division', { current: { focus } });
    expect(scrollTo).toHaveBeenCalledWith({ y: 888, animated: true });
    expect(focus).toHaveBeenCalled();
  });

  it('a question already in view is not scrolled to', async () => {
    const { result } = await renderHook(() => useForm());
    const scrollTo = jest.fn();
    (result.current.scrollRef as { current: unknown }).current = { scrollTo };
    result.current.track.onLayout(layout(0, 600));
    result.current.track.onScroll(scrolled(100));
    result.current.at('next')(layout(300));
    result.current.advance('next');
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it('a question that appears with the choice waits for its layout, then the screen moves', async () => {
    const { result } = await renderHook(() => useForm());
    const scrollTo = jest.fn();
    (result.current.scrollRef as { current: unknown }).current = { scrollTo };
    result.current.track.onLayout(layout(0, 600));
    result.current.advance('type');
    expect(scrollTo).not.toHaveBeenCalled();
    result.current.at('type')(layout(700));
    expect(scrollTo).toHaveBeenCalledWith({ y: 688, animated: true });
  });
});

describe('questions inside panels (FormStep)', () => {
  const stepAt = (y: number) => ({ current: { measureInWindow: (cb: (x: number, y: number, w: number, h: number) => void) => cb(0, y, 360, 56) } });

  it('moves to a step that is under the visible part of the window', async () => {
    const { result } = await renderHook(() => useForm());
    const scrollTo = jest.fn();
    (result.current.scrollRef as { current: unknown }).current = { scrollTo };
    result.current.track.onScroll({ nativeEvent: { contentOffset: { x: 0, y: 400 } } } as never);
    const height = Dimensions.get('window').height;
    result.current.steps.register('place-0', stepAt(height * 0.9));
    result.current.steps.advance('place-0');
    expect(scrollTo).toHaveBeenCalledWith({ y: 400 + height * 0.9 - height * 0.25, animated: true });
  });

  it('leaves a step in view where it is', async () => {
    const { result } = await renderHook(() => useForm());
    const scrollTo = jest.fn();
    (result.current.scrollRef as { current: unknown }).current = { scrollTo };
    result.current.steps.register('tests', stepAt(120));
    result.current.steps.advance('tests');
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it('a step that appears with the choice is moved to once it is laid out, and never after it is gone', async () => {
    const { result } = await renderHook(() => useForm());
    const scrollTo = jest.fn();
    (result.current.scrollRef as { current: unknown }).current = { scrollTo };
    result.current.steps.advance('place-1');
    expect(scrollTo).not.toHaveBeenCalled();
    const gone = result.current.steps.register('place-1', stepAt(5000));
    result.current.steps.ready('place-1');
    expect(scrollTo).toHaveBeenCalledTimes(1);
    gone();
    result.current.steps.advance('place-1');
    expect(scrollTo).toHaveBeenCalledTimes(1);
  });

  it('useAdvance outside a Form does nothing', async () => {
    const { result } = await renderHook(() => useAdvance());
    expect(() => result.current('anything')).not.toThrow();
  });
});

describe('the birth date in boxes', () => {
  const services = createMemoryServices();
  function Birth() {
    const [value, setValue] = useState('');
    return (
      <ServicesContext.Provider value={services}>
        <BirthDateField value={value} onChange={setValue} today={new Date(2026, 11, 11, 12)} />
      </ServicesContext.Provider>
    );
  }

  it('De corrido hasta la fecha: 14, 03 and 1996 read as «14 de marzo de 1996», with no dialog', async () => {
    await render(<Birth />);
    await act(async () => fireEvent.changeText(screen.getByLabelText('Fecha de nacimiento: día'), '14'));
    await act(async () => fireEvent.changeText(screen.getByLabelText('Fecha de nacimiento: mes'), '03'));
    await act(async () => fireEvent.changeText(screen.getByLabelText('Fecha de nacimiento: año'), '1996'));
    expect(screen.getByText('14 de marzo de 1996')).toBeTruthy();
    for (const box of ['día', 'mes', 'año']) expect(screen.getByLabelText(`Fecha de nacimiento: ${box}`).props.keyboardType).toBe('number-pad');
  });

  it('Una fecha que no existe: 31, 02 and 1996 says «Esa fecha no existe.» in the field', async () => {
    await render(<Birth />);
    await act(async () => fireEvent.changeText(screen.getByLabelText('Fecha de nacimiento: día'), '31'));
    await act(async () => fireEvent.changeText(screen.getByLabelText('Fecha de nacimiento: mes'), '02'));
    await act(async () => fireEvent.changeText(screen.getByLabelText('Fecha de nacimiento: año'), '1996'));
    expect(screen.getByText('Esa fecha no existe.')).toBeTruthy();
    expect(screen.getByLabelText('Fecha de nacimiento: día').props.accessibilityHint).toBe('Esa fecha no existe.');
  });
});

it('a sheet leaves free exactly the keyboard bar’s height, as the library draws it (decision 21)', () => {
  // Read from the library's file: importing it needs the native module.
  const source = readFileSync(require.resolve('react-native-keyboard-controller/lib/commonjs/components/KeyboardToolbar/constants.js'), 'utf8');
  expect(source).toMatch(new RegExp(`KEYBOARD_TOOLBAR_HEIGHT = ${KEYBOARD_BAR_HEIGHT};`));
});

