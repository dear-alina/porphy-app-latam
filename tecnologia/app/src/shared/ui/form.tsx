import { Feather } from '@expo/vector-icons';
import { useState, type ComponentRef, type ReactNode, type RefObject } from 'react';
import { Pressable, Text, TextInput, View, type TextInputProps } from 'react-native';
import { useSurfaceColor } from './surface';
import { fonts, makeStyles, radii, sizes, useTheme } from './theme';

// The form pieces of the app, with the look of Material 3 and the app's corners (decision 12 of
// v1-perfil-y-cuenta). Text follows the phone's font size (RNF-19). Nothing you can tap measures less than
// 48 × 48 dp, and no state depends on color alone: a chosen option carries ✓, an error an icon and a thicker
// border.

// What makes a 40 dp button reach 48 dp of touch area.
export const TOUCH_SLOP = { top: 4, bottom: 4, left: 0, right: 0 };

// A label for a group of controls (radio groups, chips): `*` for required, a muted «opcional» line.
export function Question({ children, hint, required, optional }: { children: ReactNode; hint?: string; required?: boolean; optional?: boolean }) {
  const styles = useStyles();
  const { type } = useTheme();
  return (
    <View style={styles.question}>
      <Text style={type.question}>
        {children}
        {required && <Text style={styles.required}> *</Text>}
      </Text>
      {optional && <Text style={type.hint}>opcional</Text>}
      {hint && <Text style={type.hint}>{hint}</Text>}
    </View>
  );
}

// «* Obligatorio», once at the top of a form with required fields.
export function RequiredNote() {
  const { type } = useTheme();
  const styles = useStyles();
  return (
    <Text style={type.hint}>
      <Text style={styles.required}>*</Text> Obligatorio
    </Text>
  );
}

export type TextFieldRef = ComponentRef<typeof TextInput>;

type TextFieldProps = TextInputProps & {
  label: string;
  inputRef?: RefObject<TextFieldRef | null>;
  required?: boolean;
  // The field's error, said in the field: an icon, a thick indigo border and this text, read out by TalkBack.
  // Never red (the onboarding's rule).
  error?: string | null;
  // A line of help under the field when there is no error («Se guarda como …»).
  supporting?: string | null;
  // An icon at the end (the calendar of the date).
  trailing?: ReactNode;
  // The whole field opens something instead of taking text (the date picker).
  onPressField?: () => void;
};

// Material 3 outlined text field: 56 dp, the label inside and on the border once there is text or focus.
export function TextField({
  label,
  inputRef,
  required,
  error,
  supporting,
  trailing,
  onPressField,
  style,
  onFocus,
  onBlur,
  editable = true,
  value,
  placeholder,
  ...props
}: TextFieldProps) {
  const styles = useStyles();
  const { colors } = useTheme();
  const notch = useSurfaceColor();
  const [focused, setFocused] = useState(false);
  const raised = focused || !!value || !!onPressField;
  const help = error ?? supporting;
  const field = (
    <View style={[styles.field, focused && styles.fieldFocused, !!error && styles.fieldError, !editable && styles.fieldDisabled]}>
      <Text numberOfLines={1} style={[styles.label, raised ? [styles.labelRaised, { backgroundColor: notch }] : styles.labelResting, (focused || !!error) && styles.labelActive]}>
        {label}
        {required && <Text style={styles.required}> *</Text>}
      </Text>
      <TextInput
        ref={inputRef}
        accessibilityLabel={label}
        accessibilityHint={error ?? undefined}
        placeholder={raised ? placeholder : undefined}
        placeholderTextColor={colors.muted}
        editable={editable && !onPressField}
        value={value}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        pointerEvents={onPressField ? 'none' : undefined}
        style={[styles.input, style]}
        {...props}
      />
      {error ? <Feather name="alert-circle" size={20} color={colors.primary} accessibilityElementsHidden importantForAccessibility="no" /> : trailing}
    </View>
  );
  return (
    <View style={styles.fieldWrap}>
      {onPressField ? (
        <Pressable accessibilityRole="button" accessibilityLabel={`${label}: ${value || 'Sin añadir'}`} accessibilityHint={error ?? undefined} onPress={onPressField}>
          {field}
        </Pressable>
      ) : (
        field
      )}
      {help ? (
        <Text accessibilityLiveRegion={error ? 'polite' : 'none'} style={[styles.supporting, !!error && styles.supportingError]}>
          {help}
        </Text>
      ) : null}
    </View>
  );
}

// `swatch`: a color square before the label, always with its name (never the color alone).
type Option<T extends string> = { value: T; label: string; swatch?: string };

// Material 3 connected button group, one choice out of a few, in a single row: 12 outside and 4 between
// the options, the chosen one in indigo with its ✓. A long label wraps inside its own button.
export function ConnectedButtons<T extends string>({ label, options, value, onChange }: { label: string; options: readonly Option<T>[]; value: T | null; onChange: (v: T) => void }) {
  const styles = useStyles();
  const { colors, type } = useTheme();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={styles.connected}>
      {options.map((o, i) => {
        const on = o.value === value;
        const first = i === 0;
        const last = i === options.length - 1;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="radio"
            accessibilityLabel={o.label}
            accessibilityState={{ selected: on, checked: on }}
            onPress={() => onChange(o.value)}
            style={[styles.connectedButton, first && styles.connectedFirst, last && styles.connectedLast, on && styles.connectedOn]}>
            {on && <Feather name="check" size={16} color={colors.onPrimary} />}
            {o.swatch && <View style={[styles.swatch, { backgroundColor: o.swatch }]} />}
            <Text style={[type.control, styles.connectedText, on && styles.connectedTextOn]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

// Material 3 filter chips with a single choice: pills with ✓ on the chosen one. Tapping the chosen one again
// keeps it (one is always chosen once there is a value).
export function ChoiceChips<T extends string>({ label, options, value, onChange }: { label: string; options: readonly Option<T>[]; value: T | null; onChange: (v: T) => void }) {
  const styles = useStyles();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={styles.chipRow}>
      {options.map((o) => (
        <ChipBase key={o.value} label={o.label} on={o.value === value} role="radio" onPress={() => onChange(o.value)} />
      ))}
    </View>
  );
}

function ChipBase({ label, on, onPress, role }: { label: string; on: boolean; onPress: () => void; role: 'checkbox' | 'radio' | 'button' }) {
  const styles = useStyles();
  const { colors, type } = useTheme();
  const state = role === 'checkbox' ? { checked: on } : { selected: on, checked: role === 'radio' ? on : undefined };
  return (
    <Pressable accessibilityRole={role} accessibilityLabel={label} accessibilityState={state} onPress={onPress} style={styles.chipTouch}>
      <View style={[styles.chip, on && styles.chipOn]}>
        {on && <Feather name="check" size={16} color={colors.onSecondaryContainer} />}
        <Text style={[type.control, on && styles.chipTextOn]}>{label}</Text>
      </View>
    </Pressable>
  );
}

// A filter chip that can be on or off (multi-select, or a single toggle like «No lo recuerdo»).
export function Chip({ label, on, onPress, role = 'checkbox' }: { label: string; on: boolean; onPress: () => void; role?: 'checkbox' | 'button' }) {
  return <ChipBase label={label} on={on} onPress={onPress} role={role} />;
}

export function Chips<T extends string>({ label, options, value, onChange }: { label: string; options: readonly Option<T>[]; value: readonly T[]; onChange: (v: T[]) => void }) {
  const styles = useStyles();
  return (
    <View accessibilityLabel={label} style={styles.chipRow}>
      {options.map((o) => {
        const on = value.includes(o.value);
        return <Chip key={o.value} label={o.label} on={on} onPress={() => onChange(on ? value.filter((v) => v !== o.value) : [...value, o.value])} />;
      })}
    </View>
  );
}

// Material 3 input chip: something the person added (an allergy), with its own «Quitar …» button.
export function InputChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  const styles = useStyles();
  const { colors, type } = useTheme();
  return (
    <View style={styles.inputChip}>
      <Text style={type.control}>{label}</Text>
      <Pressable accessibilityRole="button" accessibilityLabel={`Quitar ${label}`} onPress={onRemove} style={styles.inputChipRemove}>
        <Feather name="x" size={18} color={colors.onSurfaceVariant} />
      </Pressable>
    </View>
  );
}

// «Yo soy el usuario»: a 56 px card, checked on the right when chosen.
export function RoleCard({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  const styles = useStyles();
  const { colors, type } = useTheme();
  return (
    <Pressable accessibilityRole="radio" accessibilityState={{ selected }} onPress={onPress} style={[styles.roleCard, selected && styles.roleCardOn]}>
      <Text style={[type.body, styles.roleText]}>{label}</Text>
      {selected && <Feather name="check" size={18} color={colors.primary} />}
    </Pressable>
  );
}

// A borderless indigo row with a chevron (the caregiver option of the prototype).
export function LinkRow({ label, selected, onPress }: { label: string; selected?: boolean; onPress: () => void }) {
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <Pressable accessibilityRole="radio" accessibilityState={{ selected: !!selected }} onPress={onPress} style={styles.linkRow}>
      <Text style={styles.linkRowText}>{label}</Text>
      <Feather name="chevron-right" size={18} color={colors.primary} />
    </Pressable>
  );
}

// A bordered row with a checkbox, a bold title and optional help text.
export function Checkbox({ label, help, checked, onChange }: { label: string; help?: string; checked: boolean; onChange: (v: boolean) => void }) {
  const styles = useStyles();
  const { colors, type } = useTheme();
  return (
    <Pressable accessibilityRole="checkbox" accessibilityState={{ checked }} onPress={() => onChange(!checked)} style={[styles.checkRow, checked && styles.checkRowOn]}>
      <View style={[styles.box, checked && styles.boxOn]}>{checked && <Feather name="check" size={12} color={colors.onPrimary} />}</View>
      <View style={styles.checkBody}>
        <Text style={[type.body, styles.checkLabel]}>{label}</Text>
        {help && <Text style={type.hint}>{help}</Text>}
      </View>
    </Pressable>
  );
}

type ButtonKind = 'primary' | 'secondary' | 'text' | 'danger' | 'danger-text';

// Material 3 buttons: filled (no shadow), outlined, text and a filled «danger» for what erases. 40 dp
// visible and 48 dp of touch area; in a sheet's footer, 48 dp visible.
export function Button({
  title,
  onPress,
  disabled,
  kind = 'primary',
  size = 'regular',
  icon,
  accessibilityLabel,
  accessibilityHint,
}: {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  kind?: ButtonKind;
  size?: 'regular' | 'sheet';
  icon?: ReactNode;
  accessibilityLabel?: string;
  accessibilityHint?: string;
}) {
  const styles = useStyles();
  const { type } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      hitSlop={size === 'sheet' ? undefined : TOUCH_SLOP}
      style={({ pressed }) => [
        styles.button,
        size === 'sheet' && styles.buttonSheet,
        kind === 'primary' && styles.primary,
        kind === 'primary' && pressed && styles.primaryPressed,
        kind === 'secondary' && styles.secondary,
        (kind === 'text' || kind === 'danger-text') && styles.textButton,
        kind === 'danger' && styles.danger,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}>
      {icon}
      <Text style={[type.button, kind === 'primary' || kind === 'danger' ? styles.primaryText : kind === 'secondary' ? styles.secondaryText : kind === 'danger-text' ? styles.dangerText : styles.textButtonText]}>{title}</Text>
    </Pressable>
  );
}

// One 4 px bar per step; the number is only for screen readers.
export function StepBar({ step, total }: { step: number; total: number }) {
  const styles = useStyles();
  return (
    <View accessible accessibilityLabel={`Paso ${step} de ${total}`} style={styles.steps}>
      {Array.from({ length: total }, (_, i) => (
        <View key={i} style={[styles.stepBar, i < step && styles.stepBarOn]} />
      ))}
    </View>
  );
}

export function StepHeader({ step, total, title, subtitle }: { step: number; total: number; title: string; subtitle: string }) {
  const styles = useStyles();
  const { type } = useTheme();
  return (
    <View style={styles.stepHeader}>
      <StepBar step={step} total={total} />
      <Text accessibilityRole="header" style={type.screenTitle}>
        {title}
      </Text>
      <Text style={type.subtitle}>{subtitle}</Text>
    </View>
  );
}

// The footer that stays at the bottom of a step, above the keyboard.
export function StickyFooter({ children }: { children: ReactNode }) {
  const styles = useStyles();
  return <View style={styles.footer}>{children}</View>;
}

// «Falta: …» in ink, never in an error colour; it takes the focus to the first missing field.
export function MissingLine({ text, onPress }: { text: string | null; onPress: () => void }) {
  const styles = useStyles();
  const { colors } = useTheme();
  if (!text) return null;
  return (
    <Pressable accessibilityRole="button" accessibilityHint="Lleva al primer dato que falta" onPress={onPress} style={styles.missing}>
      <Feather name="info" size={16} color={colors.text2} />
      <Text style={styles.missingText}>{text}</Text>
    </Pressable>
  );
}

// A lavender notice; `done` adds a check (e.g. «Entraste con …»).
export function Note({ children, done }: { children: ReactNode; done?: boolean }) {
  const styles = useStyles();
  const { colors, type } = useTheme();
  return (
    <View style={styles.note}>
      {done && <Feather name="check-circle" size={16} color={colors.primary} />}
      <Text style={[type.body, styles.noteText]}>{children}</Text>
    </View>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  question: { gap: 4 },
  required: { color: colors.primary },
  fieldWrap: { gap: 4 },
  field: {
    minHeight: sizes.field,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: colors.outline,
    borderRadius: radii.control,
    paddingLeft: 16,
    paddingRight: 12,
    backgroundColor: 'transparent',
  },
  fieldFocused: { borderColor: colors.primary, borderWidth: 2, paddingLeft: 15, paddingRight: 11 },
  fieldError: { borderColor: colors.primary, borderWidth: 2, paddingLeft: 15, paddingRight: 11 },
  fieldDisabled: { opacity: 0.5 },
  label: { position: 'absolute', left: 12, fontFamily: fonts.body, color: colors.onSurfaceVariant, paddingHorizontal: 4 },
  labelResting: { top: 17, fontSize: 14, lineHeight: 20 },
  labelRaised: { top: -9, fontSize: 12, lineHeight: 16 },
  labelActive: { color: colors.primary },
  input: { flex: 1, minHeight: sizes.field - 2, paddingVertical: 8, fontFamily: fonts.body, fontSize: 16, color: colors.onSurface, outlineWidth: 0 }, // the field's own border shows the focus, also on the web
  supporting: { fontFamily: fonts.body, fontSize: 12, lineHeight: 16, color: colors.onSurfaceVariant, paddingHorizontal: 16 },
  supportingError: { fontFamily: fonts.bodySemi, color: colors.onSurface },
  connected: { flexDirection: 'row', gap: 4, minHeight: sizes.touch },
  connectedButton: {
    flex: 1,
    minHeight: sizes.touch,
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: colors.outline,
  },
  connectedFirst: { borderTopLeftRadius: radii.control, borderBottomLeftRadius: radii.control },
  connectedLast: { borderTopRightRadius: radii.control, borderBottomRightRadius: radii.control },
  connectedOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  swatch: { width: 10, height: 10, borderRadius: 3 },
  connectedText: { textAlign: 'center', color: colors.onSurface, flexShrink: 1 },
  connectedTextOn: { color: colors.onPrimary, fontFamily: fonts.bodyBold },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 8 },
  chipTouch: { minHeight: sizes.touch, justifyContent: 'center' },
  chip: { minHeight: 32, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 6, borderRadius: radii.pill, borderWidth: 1, borderColor: colors.outline },
  chipOn: { backgroundColor: colors.secondaryContainer, borderColor: colors.secondaryContainer, paddingLeft: 10 },
  chipTextOn: { color: colors.onSecondaryContainer, fontFamily: fonts.bodyBold },
  inputChip: { minHeight: 32, flexDirection: 'row', alignItems: 'center', gap: 2, paddingLeft: 12, borderRadius: radii.pill, borderWidth: 1, borderColor: colors.outline, marginVertical: 8 },
  inputChipRemove: { width: sizes.touch, height: sizes.touch, marginVertical: -8, alignItems: 'center', justifyContent: 'center' },
  roleCard: { minHeight: sizes.roleCard, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, borderRadius: radii.card, borderWidth: 1, borderColor: colors.outline, backgroundColor: colors.surface },
  roleCardOn: { backgroundColor: colors.chosen, borderWidth: 2, borderColor: colors.primary, paddingHorizontal: 15 },
  roleText: { fontFamily: fonts.bodySemi, flex: 1 },
  linkRow: { minHeight: sizes.touch, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 4 },
  linkRowText: { fontFamily: fonts.bodyMedium, fontSize: 14, color: colors.primary, flex: 1 },
  checkRow: { minHeight: sizes.touch, flexDirection: 'row', gap: 12, alignItems: 'flex-start', paddingVertical: 12, paddingHorizontal: 12, borderWidth: 1, borderColor: colors.line, borderRadius: radii.control, backgroundColor: colors.surface },
  checkRowOn: { borderColor: colors.lilac, backgroundColor: colors.soft },
  box: { width: 18, height: 18, marginTop: 1, borderRadius: 4, borderWidth: 1.5, borderColor: colors.outline, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface },
  boxOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  checkBody: { flex: 1, gap: 2 },
  checkLabel: { fontFamily: fonts.bodySemi },
  button: { minHeight: sizes.button, borderRadius: radii.control, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 10 },
  buttonSheet: { minHeight: sizes.sheetButton },
  primary: { backgroundColor: colors.primary },
  primaryPressed: { backgroundColor: colors.primaryPressed },
  primaryText: { color: colors.onPrimary },
  secondary: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.outline },
  secondaryText: { color: colors.primary },
  textButton: { backgroundColor: 'transparent', paddingHorizontal: 12 },
  danger: { backgroundColor: colors.error },
  textButtonText: { color: colors.link, fontFamily: fonts.bodySemi, fontSize: 14 },
  dangerText: { color: colors.error, fontFamily: fonts.bodySemi, fontSize: 14 }, // «Borrar mi cuenta»
  pressed: { opacity: 0.88 },
  disabled: { opacity: 0.38 },
  steps: { flexDirection: 'row', gap: 6 },
  stepBar: { flex: 1, height: 4, borderRadius: 4, backgroundColor: colors.lavender },
  stepBarOn: { backgroundColor: colors.primary },
  stepHeader: { gap: 8, marginBottom: 4 },
  footer: { paddingTop: 12, paddingBottom: 18, paddingHorizontal: sizes.screenPadding, gap: 8, borderTopWidth: 1, borderTopColor: colors.outlineVariant, backgroundColor: colors.surface },
  missing: { minHeight: sizes.touch, flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center' },
  missingText: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: colors.text2, flexShrink: 1 },
  note: { flexDirection: 'row', gap: 8, alignItems: 'flex-start', backgroundColor: colors.soft, borderWidth: 1, borderColor: colors.lilac, borderRadius: radii.control, paddingVertical: 10, paddingHorizontal: 12 },
  noteText: { flex: 1 },
}));
