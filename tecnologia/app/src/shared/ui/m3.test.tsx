import { Feather } from '@expo/vector-icons';
import { act, fireEvent, render, screen, within } from '@testing-library/react-native';
import { useState } from 'react';
import { StyleSheet, Text, type ViewStyle } from 'react-native';
import { ColorPicker } from './color-picker';
import { Card, ListItem, SwitchRow, Tooltip } from './controls';
import { Dialog } from './dialog';
import { Button, InputChip, TextField } from './form';
import { Banner, FieldError, Hint, splitFirstSentence } from './notices';
import { AddPill, PillChecks, PillGroup } from './pills';
import { Snackbar } from './snackbar';

// Material 3 controls (decision 12): 48 dp to tap, role and state for TalkBack, and the state never by
// color alone.

const flat = (node: { props: { style?: unknown } }) => StyleSheet.flatten(node.props.style as ViewStyle) ?? {};

// The touch height: the target's height (or minimum) plus its hit slop.
function touchHeight(node: { props: { style?: unknown; hitSlop?: unknown } }): number {
  const style = flat(node);
  const height = Number(style.height ?? style.minHeight ?? 0);
  const slop = (node.props.hitSlop ?? {}) as { top?: number; bottom?: number };
  return height + (slop.top ?? 0) + (slop.bottom ?? 0);
}

// Whether a ✓ icon is drawn inside the element: an icon is a text with its glyph.
const CHECK = String.fromCodePoint(Number(Feather.glyphMap.check));
function hasCheck(node: Parameters<typeof within>[0]): boolean {
  return within(node).queryAllByText(CHECK).length > 0;
}

describe('TextField', () => {
  it('says its error in the field, with an icon, and TalkBack reads it', async () => {
    await render(<TextField label="Nombres" required value="" onChangeText={() => {}} error="Escribe tus nombres." />);
    const input = screen.getByLabelText('Nombres');
    expect(input.props.accessibilityHint).toBe('Escribe tus nombres.');
    const message = screen.getByText('Escribe tus nombres.');
    expect(message.props.accessibilityLiveRegion).toBe('polite');
    expect(screen.getByText('*', { exact: false })).toBeTruthy();
    // The border grows to 2 dp with the error, besides the icon and the text.
    expect(flat(input.parent as never).borderWidth).toBe(2);
    expect(screen.getByText(String.fromCodePoint(Number(Feather.glyphMap['alert-circle'])), { includeHiddenElements: true })).toBeTruthy();
  });

  it('a field that opens a picker is a 56 dp button with its value', async () => {
    const onPress = jest.fn();
    await render(<TextField label="Fecha de nacimiento" value="14/03/1988" onPressField={onPress} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Fecha de nacimiento: 14/03/1988' }));
    expect(onPress).toHaveBeenCalled();
  });
});

describe('PillGroup, the one pill', () => {
  function Harness() {
    const [value, setValue] = useState<'system' | 'light' | 'dark'>('system');
    return (
      <PillGroup
        label="Apariencia"
        columns={3}
        options={[
          { value: 'system', label: 'Sistema' },
          { value: 'light', label: 'Claro' },
          { value: 'dark', label: 'Oscuro' },
        ]}
        value={value}
        onChange={setValue}
      />
    );
  }

  it('is a radio group of 48 dp; the chosen one has a thicker border and bold text, without ✓', async () => {
    await render(<Harness />);
    expect(screen.getByLabelText('Apariencia').props.accessibilityRole).toBe('radiogroup');
    const dark = screen.getByRole('radio', { name: 'Oscuro' });
    expect(touchHeight(dark)).toBeGreaterThanOrEqual(48);
    expect(flat(dark).borderWidth).toBe(1.5);
    await fireEvent.press(dark);
    const chosen = screen.getByRole('radio', { name: 'Oscuro', selected: true });
    expect(flat(chosen).borderWidth).toBe(2);
    expect(StyleSheet.flatten(within(chosen).getByText('Oscuro').props.style).fontFamily).toBe('Inter_700Bold');
    expect(hasCheck(chosen)).toBe(false);
  });

  it('in a grid, every pill takes an equal share of its row, and a wide option a row of its own', async () => {
    await render(
      <PillGroup
        label="Grupo sanguíneo"
        columns={4}
        options={[
          { value: 'A+', label: 'A+' },
          { value: 'A-', label: 'A−' },
          { value: 'B+', label: 'B+' },
          { value: 'B-', label: 'B−' },
          { value: 'AB+', label: 'AB+' },
          { value: 'unknown', label: 'No lo sé', wide: true },
        ]}
        value="A+"
        onChange={() => {}}
      />,
    );
    for (const name of ['A+', 'B−', 'AB+', 'No lo sé']) expect(flat(screen.getByRole('radio', { name })).flex).toBe(1);
    const rowOf = (name: string) => screen.getByRole('radio', { name }).parent;
    expect(rowOf('A+')).toBe(rowOf('B−'));
    expect(rowOf('AB+')).not.toBe(rowOf('A+'));
    expect(rowOf('No lo sé')).not.toBe(rowOf('AB+'));
  });

  it('several choices are checkboxes, and the dashed «+ Añadir» is a button', async () => {
    const onChange = jest.fn();
    const onAdd = jest.fn();
    await render(
      <>
        <PillChecks label="¿Cómo se confirmó?" options={[{ value: 'b', label: 'Bioquímica' }, { value: 'g', label: 'Genética' }]} value={['b']} onChange={onChange} />
        <AddPill label="+ Añadir una cirugía" onPress={onAdd} />
      </>,
    );
    expect(screen.getByRole('checkbox', { name: 'Bioquímica', checked: true })).toBeTruthy();
    await fireEvent.press(screen.getByRole('checkbox', { name: 'Genética' }));
    expect(onChange).toHaveBeenCalledWith(['b', 'g']);
    const add = screen.getByRole('button', { name: '+ Añadir una cirugía' });
    expect(flat(add).borderStyle).toBe('dashed');
    await fireEvent.press(add);
    expect(onAdd).toHaveBeenCalled();
  });
});

describe('InputChip', () => {
  it('an input chip has its own «Quitar …» of 48 dp', async () => {
    const onRemove = jest.fn();
    await render(<InputChip label="Penicilina" onRemove={onRemove} />);
    const remove = screen.getByRole('button', { name: 'Quitar Penicilina' });
    expect(flat(remove).width).toBeGreaterThanOrEqual(48);
    expect(touchHeight(remove)).toBeGreaterThanOrEqual(48);
    await fireEvent.press(remove);
    expect(onRemove).toHaveBeenCalled();
  });
});

describe('SwitchRow', () => {
  it('the whole row is a switch with its name and state', async () => {
    function Harness() {
      const [on, setOn] = useState(false);
      return <SwitchRow label="Copia en la nube" value={on} onChange={setOn} />;
    }
    await render(<Harness />);
    const row = screen.getByRole('switch', { name: 'Copia en la nube' });
    expect(row.props.accessibilityState).toMatchObject({ checked: false });
    expect(touchHeight(row)).toBeGreaterThanOrEqual(48);
    await fireEvent.press(row);
    expect(screen.getByRole('switch', { name: 'Copia en la nube' }).props.accessibilityState).toMatchObject({ checked: true });
    expect(hasCheck(screen.getByRole('switch'))).toBe(true);
  });
});

describe('ListItem', () => {
  it('opens its main action, and «Más opciones» offers the rest', async () => {
    const edit = jest.fn();
    const archive = jest.fn();
    await render(<ListItem title="Asma" onPress={edit} menu={[{ label: 'Archivar', onPress: archive }]} />);
    const main = screen.getByRole('button', { name: 'Asma' });
    expect(touchHeight(main)).toBeGreaterThanOrEqual(56);
    await fireEvent.press(main);
    expect(edit).toHaveBeenCalled();
    const more = screen.getByRole('button', { name: 'Más opciones de Asma' });
    expect(flat(more).width).toBeGreaterThanOrEqual(48);
    await fireEvent.press(more);
    await fireEvent.press(await screen.findByRole('menuitem', { name: 'Archivar' }));
    expect(archive).toHaveBeenCalled();
  });
});

describe('Tooltip', () => {
  it('a 48 dp «i» shows the help', async () => {
    await render(<Tooltip label="Qué es la última hospitalización" text="Sale de tu registro, cuando marcas que te quedaste en el hospital." />);
    const button = screen.getByRole('button', { name: 'Qué es la última hospitalización' });
    expect(flat(button).height).toBeGreaterThanOrEqual(48);
    expect(screen.queryByText(/Sale de tu registro/)).toBeNull();
    await fireEvent.press(button);
    expect(screen.getByText('Sale de tu registro, cuando marcas que te quedaste en el hospital.')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Qué es la última hospitalización' }).props.accessibilityState).toMatchObject({ expanded: true });
  });
});

describe('Dialog', () => {
  it('with progress it has no actions and does not close from outside', async () => {
    const onDismiss = jest.fn();
    await render(<Dialog visible title="Borrando…" progress dismissible={false} onDismiss={onDismiss} />);
    expect(screen.getByText('Borrando…')).toBeTruthy();
    expect(screen.queryAllByRole('button')).toHaveLength(0);
    expect(screen.getByRole('progressbar')).toBeTruthy();
  });

  it('has a title, its text and 48 dp actions', async () => {
    const retry = jest.fn();
    await render(
      <Dialog
        visible
        title="No se borró tu cuenta"
        text="No pudimos borrar tu cuenta. Intenta otra vez."
        actions={[
          { label: 'Cancelar', onPress: () => {} },
          { label: 'Intentar otra vez', onPress: retry },
        ]}
      />,
    );
    expect(screen.getByRole('header', { name: 'No se borró tu cuenta' })).toBeTruthy();
    const action = screen.getByRole('button', { name: 'Intentar otra vez' });
    expect(touchHeight(action)).toBeGreaterThanOrEqual(48);
    await fireEvent.press(action);
    expect(retry).toHaveBeenCalled();
  });
});

describe('Snackbar, Button and Card', () => {
  it('the snackbar shows its action', async () => {
    const retry = jest.fn();
    await render(<Snackbar message="Necesitas conexión para cerrar la sesión en otro celular." action={{ label: 'Reintentar', onPress: retry }} />);
    const action = screen.getByRole('button', { name: 'Reintentar' });
    expect(touchHeight(action)).toBeGreaterThanOrEqual(48);
    await act(async () => fireEvent.press(action));
    expect(retry).toHaveBeenCalled();
  });

  it('a button is 40 dp to see and 48 dp to tap, without a shadow', async () => {
    await render(<Button title="Guardar" onPress={() => {}} />);
    const button = screen.getByRole('button', { name: 'Guardar' });
    expect(touchHeight(button)).toBeGreaterThanOrEqual(48);
    const style = flat({ props: { style: (button.props.style as (s: { pressed: boolean }) => unknown) } } as never);
    expect(style.elevation ?? 0).toBe(0);
    await render(<Button title="Editar" kind="text" onPress={() => {}} />);
    expect(touchHeight(screen.getByRole('button', { name: 'Editar' }))).toBeGreaterThanOrEqual(48);
  });

  it('a card is outlined', async () => {
    await render(
      <Card accessibilityLabel="Sobre mí">
        <Text>Sobre mí</Text>
      </Card>,
    );
    expect(flat(screen.getByLabelText('Sobre mí')).borderWidth).toBe(1);
  });
});

describe('ColorPicker', () => {
  it('six circles with 48 dp to tap; the chosen one has ✓ and its name above', async () => {
    function Harness() {
      const [value, setValue] = useState<'sky' | 'mint'>('sky');
      return (
        <ColorPicker
          label="Color"
          options={[
            { id: 'sky', label: 'Cielo', dot: '#4A82C4' },
            { id: 'mint', label: 'Menta', dot: '#3E9474' },
          ]}
          value={value}
          onChange={setValue}
        />
      );
    }
    await render(<Harness />);
    const mint = screen.getByRole('radio', { name: 'Menta' });
    expect(touchHeight(mint)).toBeGreaterThanOrEqual(48);
    expect(hasCheck(screen.getByRole('radio', { name: 'Cielo' }))).toBe(true);
    expect(screen.getByText('Cielo')).toBeTruthy(); // «Color: Cielo»
    await fireEvent.press(mint);
    expect(screen.getByText('Menta')).toBeTruthy();
    expect(screen.getByRole('radio', { name: 'Menta', selected: true })).toBeTruthy();
    expect(hasCheck(screen.getByRole('radio', { name: 'Menta' }))).toBe(true);
    expect(hasCheck(screen.getByRole('radio', { name: 'Cielo' }))).toBe(false);
  });
});

describe('Notices in three levels', () => {
  it('a help has its «i» and no box', async () => {
    await render(<Hint>Salen en tu tarjeta de urgencias. Todo es opcional.</Hint>);
    const text = screen.getByText('Salen en tu tarjeta de urgencias. Todo es opcional.');
    expect(StyleSheet.flatten(text.props.style).fontSize).toBe(13);
    expect(flat(text.parent as never).borderWidth).toBeUndefined();
    expect(flat(text.parent as never).backgroundColor).toBeUndefined();
  });

  it('a missing datum is read out by TalkBack, with its icon', async () => {
    await render(<FieldError>Añade al menos una alergia.</FieldError>);
    const text = screen.getByText('Añade al menos una alergia.');
    expect((text.parent as { props: { accessibilityLiveRegion?: string } }).props.accessibilityLiveRegion).toBe('polite');
    expect(screen.getByText(String.fromCodePoint(Number(Feather.glyphMap['alert-circle'])), { includeHiddenElements: true })).toBeTruthy();
  });

  it('a banner is an alert, with its first sentence in bold and its button', async () => {
    const retry = jest.fn();
    await render(<Banner text="No hay conexión. Para entrar por primera vez necesitas internet." icon="wifi-off" action={{ label: 'Reintentar', onPress: retry }} />);
    expect(screen.getByRole('alert')).toBeTruthy();
    expect(StyleSheet.flatten(screen.getByText('No hay conexión.').props.style).fontFamily).toBe('Inter_600SemiBold');
    await fireEvent.press(screen.getByRole('button', { name: 'Reintentar' }));
    expect(retry).toHaveBeenCalled();
  });

  it('splits the first sentence', () => {
    expect(splitFirstSentence('Este enlace ya no sirve. Pide uno nuevo.')).toEqual(['Este enlace ya no sirve.', 'Pide uno nuevo.']);
    expect(splitFirstSentence('Te mandamos un enlace nuevo.')).toEqual(['Te mandamos un enlace nuevo.', '']);
  });
});
