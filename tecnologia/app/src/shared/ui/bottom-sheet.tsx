import type { ReactNode } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { KeyboardAvoidingView, KeyboardAwareScrollView, useKeyboardState } from 'react-native-keyboard-controller';
import { FormKeyboardBar, FormScope, KEYBOARD_BAR_HEIGHT } from './keyboard-form';
import { SurfaceContext } from './surface';
import { fonts, makeStyles, radii, sizes, useTheme } from './theme';

// Material 3 bottom sheet: 28 dp corners on top, the 32 × 4 drag handle, the title, the content scrolling,
// and a footer that stays in view. Tapping outside or the back button closes it. Its fields fill in without going
// back, with the keyboard's bar (decision 16 of v1-resto-de-pantallas), on Android as on iOS.
export function BottomSheet({
  visible,
  onClose,
  title,
  subtitle,
  children,
  footer,
  header,
}: {
  visible: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
  header?: ReactNode; // in place of the title, when it carries controls (the month's arrows)
}) {
  const styles = useStyles();
  const { type } = useTheme();
  // The keyboard's bar sits over the sheet's foot: while it shows, the sheet keeps its height above the bar.
  const keyboardOpen = useKeyboardState((s) => s.isVisible);
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <FormScope>
        <KeyboardAvoidingView behavior="padding" style={styles.backdrop}>
          <Pressable accessible={false} style={styles.scrim} onPress={onClose} />
          <SurfaceContext.Provider value="surfaceContainerLow">
            <View accessibilityViewIsModal style={[styles.sheet, keyboardOpen && styles.aboveBar]}>
              <View style={styles.grab} />
              <KeyboardAwareScrollView bottomOffset={16} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.body}>
                {header ??
                  (title && (
                    <View style={styles.head}>
                      <Text accessibilityRole="header" style={type.sheetTitle}>
                        {title}
                      </Text>
                      {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
                    </View>
                  ))}
                {children}
              </KeyboardAwareScrollView>
              {footer && <View style={styles.footer}>{footer}</View>}
            </View>
          </SurfaceContext.Provider>
        </KeyboardAvoidingView>
        <FormKeyboardBar />
      </FormScope>
    </Modal>
  );
}

// The two buttons at the foot of a sheet, side by side, or a single one: 48 dp, no shadow.
export function SheetButton({ title, onPress, kind = 'primary', disabled }: { title: string; onPress: () => void; kind?: 'primary' | 'secondary' | 'danger'; disabled?: boolean }) {
  const styles = useStyles();
  const { type } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.button, styles[kind], disabled && styles.disabled, pressed && !disabled && styles.pressed]}>
      <Text style={[type.button, kind === 'primary' ? styles.onPrimary : kind === 'danger' ? styles.dangerText : styles.secondaryText]}>{title}</Text>
    </Pressable>
  );
}

const useStyles = makeStyles(({ colors, shadow }) => ({
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: colors.scrim },
  scrim: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  sheet: { maxHeight: '88%', backgroundColor: colors.surfaceContainerLow, borderTopLeftRadius: radii.sheet, borderTopRightRadius: radii.sheet, paddingTop: 16, ...shadow.sheet },
  aboveBar: { marginBottom: KEYBOARD_BAR_HEIGHT }, // the bar's real height, not its buttons' 48
  grab: { width: 32, height: 4, borderRadius: 2, backgroundColor: colors.outline, alignSelf: 'center', marginBottom: 12, opacity: 0.6 },
  body: { paddingHorizontal: sizes.screenPadding, paddingBottom: 16, gap: 12 },
  head: { gap: 4, marginBottom: 4 }, // with the body's gap of 12: 16 to a first field (decision 28)
  subtitle: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: colors.onSurfaceVariant },
  footer: { flexDirection: 'row', gap: 10, paddingHorizontal: sizes.screenPadding, paddingTop: 12, paddingBottom: 20, borderTopWidth: 1, borderTopColor: colors.outlineVariant },
  button: { flex: 1, minHeight: sizes.sheetButton, borderRadius: radii.control, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12 },
  primary: { backgroundColor: colors.primary },
  secondary: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.outline },
  danger: { backgroundColor: colors.error },
  disabled: { opacity: 0.38 },
  pressed: { opacity: 0.85 },
  onPrimary: { color: colors.onPrimary },
  secondaryText: { color: colors.primary },
  dangerText: { color: colors.onError },
}));
