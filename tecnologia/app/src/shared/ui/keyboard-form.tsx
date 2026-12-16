import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ComponentRef, type PropsWithChildren, type ReactNode, type RefObject } from 'react';
import { Dimensions, Pressable, Text, View, type LayoutChangeEvent, type NativeScrollEvent, type NativeSyntheticEvent, type StyleProp, type ViewStyle } from 'react-native';
import { FocusedInputEvents, KeyboardAwareScrollView, KeyboardController, KeyboardToolbar } from 'react-native-keyboard-controller';
import { fonts, makeStyles, sizes, useTheme } from './theme';

// Filling a form without going back (decision 16 of v1-resto-de-pantallas, spec `appearance`): the scroll view
// keeps the focused field above the keyboard and its bar, the bar has «‹», «›» and «Listo», the keyboard's key
// says «Siguiente» (or «Listo» in the last field), and choosing a pill or a value from a list moves down to the
// next question. The native focus order is the order of the fields on screen.

// Where the focus is among the form's fields, from the library's native events. `count` 0: not known yet.
type FocusPosition = { current: number; count: number };

type FormContextValue = { position: FocusPosition; steps: FormHandle['steps'] | null };
const FormContext = createContext<FormContextValue | null>(null);

// What a TextField inside a Form does with the keyboard's key: «Siguiente» moves on, «Listo» in the last one
// closes the keyboard. Outside a Form, nothing changes.
export function useFormKey(focused: boolean) {
  const form = useContext(FormContext);
  if (!form) return null;
  const last = focused && form.position.count > 0 && form.position.current === form.position.count - 1;
  return {
    returnKeyType: last ? ('done' as const) : ('next' as const),
    submitBehavior: last ? ('blurAndSubmit' as const) : ('submit' as const),
    onSubmitEditing: () => {
      if (last) void KeyboardController.dismiss();
      else KeyboardController.setFocusTo('next');
    },
  };
}

type ScrollRef = ComponentRef<typeof KeyboardAwareScrollView>;
type Focusable = RefObject<{ focus: () => void } | null>;

// The form's handle: `at(key)` marks where each question sits, `jump(key)` scrolls there (the «Falta: …» line),
// and `advance(key, field?)` is for what is not typed: after choosing a single pill or a value from a list, it
// scrolls to the next question if it is out of view and, if that question is a text field, gives it the focus.
export function useForm() {
  const scrollRef = useRef<ScrollRef>(null);
  const positions = useRef(new Map<string, number>());
  const view = useRef({ y: 0, height: 0 });
  // A question that appears with the choice (the type after «Sí») has no place yet: the move waits for its layout.
  const pending = useRef<{ key: string; field?: Focusable } | null>(null);

  const jump = useCallback((key: string) => {
    const y = positions.current.get(key);
    if (y !== undefined) scrollRef.current?.scrollTo({ y: Math.max(0, y - 12), animated: true });
  }, []);
  const moveTo = useCallback(
    (key: string, field?: Focusable) => {
      const y = positions.current.get(key)!;
      const { y: top, height } = view.current;
      // Out of view: its top is under the lower third of the visible area, or above it.
      if (height > 0 && (y > top + height * 0.66 || y < top)) jump(key);
      field?.current?.focus();
    },
    [jump],
  );
  const at = useCallback(
    (key: string) => (e: LayoutChangeEvent) => {
      positions.current.set(key, e.nativeEvent.layout.y);
      if (pending.current?.key === key) {
        const { field } = pending.current;
        pending.current = null;
        moveTo(key, field);
      }
    },
    [moveTo],
  );
  const advance = useCallback(
    (key: string, field?: Focusable) => {
      if (positions.current.has(key)) moveTo(key, field);
      else pending.current = { key, field };
    },
    [moveTo],
  );
  const track = useMemo(
    () => ({
      onScroll: (e: NativeSyntheticEvent<NativeScrollEvent>) => {
        view.current.y = e.nativeEvent.contentOffset.y;
      },
      onLayout: (e: LayoutChangeEvent) => {
        view.current.height = e.nativeEvent.layout.height;
      },
    }),
    [],
  );
  // Questions marked with <FormStep>, at any depth (a panel inside a card): they are measured on the window.
  const stepRefs = useRef(new Map<string, Measurable>());
  const pendingStep = useRef<string | null>(null);
  const moveToStep = useCallback((name: string) => {
    const node = stepRefs.current.get(name)?.current;
    if (!node) return false;
    node.measureInWindow((_x, y) => {
      const height = Dimensions.get('window').height;
      // Out of view: its top is under the lower part of the window, or above it.
      if (y > height * 0.6 || y < 0) scrollRef.current?.scrollTo({ y: Math.max(0, view.current.y + y - height * 0.25), animated: true });
    });
    return true;
  }, []);
  const registerStep = useCallback((name: string, ref: Measurable) => {
    stepRefs.current.set(name, ref);
    return () => {
      if (stepRefs.current.get(name) === ref) stepRefs.current.delete(name);
    };
  }, []);
  // A step that appears with the choice is moved to once it is laid out.
  const stepReady = useCallback(
    (name: string) => {
      if (pendingStep.current === name && moveToStep(name)) pendingStep.current = null;
    },
    [moveToStep],
  );
  const advanceToStep = useCallback(
    (name: string) => {
      if (!moveToStep(name)) pendingStep.current = name;
    },
    [moveToStep],
  );
  const steps = useMemo(() => ({ register: registerStep, ready: stepReady, advance: advanceToStep }), [registerStep, stepReady, advanceToStep]);
  return { scrollRef, at, jump, advance, track, steps };
}

type Measurable = RefObject<{ measureInWindow: (cb: (x: number, y: number, w: number, h: number) => void) => void } | null>;

// A question inside a Form that `useAdvance()` can move to, wherever it sits in the tree.
export function FormStep({ name, children, style }: { name: string; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const form = useContext(FormContext);
  const ref = useRef<ComponentRef<typeof View>>(null);
  const steps = form?.steps;
  useEffect(() => steps?.register(name, ref), [steps, name]);
  return (
    <View ref={ref} collapsable={false} onLayout={() => steps?.ready(name)} style={style}>
      {children}
    </View>
  );
}

// After choosing a single pill or a value from a list: `advance('next-step')` scrolls to that <FormStep> if it is
// out of view. Outside a Form it does nothing.
export function useAdvance(): (name: string) => void {
  const form = useContext(FormContext);
  const steps = form?.steps;
  return useCallback((name: string) => steps?.advance(name), [steps]);
}

export type FormHandle = ReturnType<typeof useForm>;

// The bar over the keyboard, 48 dp buttons named for TalkBack in Spanish.
const LABELS: Record<string, string> = {
  'keyboard.toolbar.previous': 'Campo anterior',
  'keyboard.toolbar.next': 'Campo siguiente',
  'keyboard.toolbar.done': 'Listo',
};

function ToolbarButton({ children, onPress, disabled, testID, style }: PropsWithChildren<{ onPress: () => void; disabled?: boolean; testID: string; style?: ViewStyle }>) {
  const styles = useStyles();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={LABELS[testID] ?? testID}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      testID={testID}
      style={({ pressed }) => [styles.toolbarButton, style, pressed && styles.pressed]}>
      {children}
    </Pressable>
  );
}

// `offset`: how far the screen's bottom is above the window's (the tabs' bar), so the bar sits on the keyboard.
// The bar's height as react-native-keyboard-controller draws it (KEYBOARD_TOOLBAR_HEIGHT): a sheet leaves exactly this
// much free above the keyboard, so nothing of the screen behind shows between them.
export const KEYBOARD_BAR_HEIGHT = 42;

export function FormKeyboardBar({ offset = 0 }: { offset?: number }) {
  const { colors } = useTheme();
  const styles = useStyles();
  // The library picks light or dark from the keyboard; the app's own mode decides here, so both are the same.
  const palette = { primary: colors.primary, disabled: colors.calFuture, background: colors.surfaceContainer, ripple: colors.lavender };
  const theme = { light: palette, dark: palette };
  return (
    <KeyboardToolbar theme={theme} offset={{ closed: 0, opened: offset }}>
      <KeyboardToolbar.Prev button={ToolbarButton as never} />
      <KeyboardToolbar.Next button={ToolbarButton as never} />
      <KeyboardToolbar.Content />
      <KeyboardToolbar.Done button={ToolbarButton as never} text={<Text style={styles.done}>Listo</Text>} />
    </KeyboardToolbar>
  );
}

type FormProps = {
  form?: FormHandle;
  children: ReactNode;
  contentContainerStyle?: StyleProp<ViewStyle>;
  style?: StyleProp<ViewStyle>;
  // In a bottom sheet the bar goes once, outside the sheet's scroll; a screen draws it here.
  toolbar?: boolean;
  // A screen inside the tabs: the height of the tabs' bar (decision 21).
  toolbarOffset?: number;
};

// The scroll view of every form: the access, onboarding, Perfil's editors, the log's sheets and S3's forms.
// Without a `form` handle it makes its own, so <FormStep> and useAdvance() work in any Form.
export function Form({ form, ...rest }: FormProps) {
  const own = useForm();
  return <FormView {...rest} form={form ?? own} />;
}

function FormView({ form: { scrollRef, track, steps }, children, contentContainerStyle, style, toolbar = true, toolbarOffset = 0 }: FormProps & { form: FormHandle }) {
  const [position, setPosition] = useState<FocusPosition>({ current: 0, count: 0 });
  useEffect(() => {
    // The Jest double of the library has no focus events.
    const sub = FocusedInputEvents?.addListener?.('focusDidSet', (e: FocusPosition) => setPosition({ current: e.current, count: e.count }));
    return () => sub?.remove();
  }, []);
  const value = useMemo(() => ({ position, steps }), [position, steps]);
  return (
    <FormContext.Provider value={value}>
      <KeyboardAwareScrollView
        ref={scrollRef}
        bottomOffset={sizes.touch + 16}
        keyboardShouldPersistTaps="handled"
        onScroll={track.onScroll}
        onLayout={track.onLayout}
        scrollEventThrottle={64}
        style={style}
        contentContainerStyle={contentContainerStyle}>
        {children}
      </KeyboardAwareScrollView>
      {toolbar && <FormKeyboardBar offset={toolbarOffset} />}
    </FormContext.Provider>
  );
}

// For a sheet whose scroll view is not the Form's own (the bar is drawn by the sheet).
export function FormScope({ children }: { children: ReactNode }) {
  const [position, setPosition] = useState<FocusPosition>({ current: 0, count: 0 });
  useEffect(() => {
    const sub = FocusedInputEvents?.addListener?.('focusDidSet', (e: FocusPosition) => setPosition({ current: e.current, count: e.count }));
    return () => sub?.remove();
  }, []);
  const value = useMemo(() => ({ position, steps: null }), [position]);
  return <FormContext.Provider value={value}>{children}</FormContext.Provider>;
}

const useStyles = makeStyles(({ colors }) => ({
  toolbarButton: { minWidth: sizes.touch, minHeight: sizes.touch, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
  pressed: { opacity: 0.7 },
  done: { fontFamily: fonts.bodySemi, fontSize: 15, color: colors.primary },
}));
