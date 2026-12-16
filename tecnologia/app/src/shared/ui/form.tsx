import { Feather } from '@expo/vector-icons';
import { useState, type ComponentRef, type ReactNode, type RefObject } from 'react';
import { Pressable, Text, TextInput, View, type TextInputProps } from 'react-native';
import { FIELD_RULES, counterText, type FieldKind } from '@/shared/domain/limits';
import { useFormKey } from './keyboard-form';
import { useSurfaceColor } from './surface';
import { fonts, makeStyles, radii, sizes, space, useTheme } from './theme';

// The rules of the fields, for the few plain inputs a screen draws itself (lesion words, the light minutes).
export { FIELD_RULES };

// The form pieces of the app, with the look of Material 3 and the app's corners (decision 12 of
// v1-perfil-y-cuenta). Text follows the phone's font size (RNF-19). Nothing you can tap measures less than
// 48 × 48 dp, and no state depends on color alone: a chosen option has a thicker border and bold text (the pill
// in pills.tsx), an error an icon and a thicker border.

// What makes a 40 dp button reach 48 dp of touch area.
export const TOUCH_SLOP = { top: 4, bottom: 4, left: 0, right: 0 };

// A label for a group of controls (radio groups, chips): `*` for required, «(opcional)» beside it, smaller and
// muted (decision 27).
export function Question({ children, hint, required, optional }: { children: ReactNode; hint?: string; required?: boolean; optional?: boolean }) {
  const styles = useStyles();
  const { type } = useTheme();
  return (
    <View style={styles.question}>
      <Text style={type.question} accessibilityLabel={optional && typeof children === 'string' ? `${children}, opcional` : undefined}>
        {children}
        {required && <Text style={styles.required}> *</Text>}
        {optional && <Text style={styles.optional}> (opcional)</Text>}
      </Text>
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
  // «(opcional)» beside the label, smaller and muted; TalkBack reads «{label}, opcional» (decision 27).
  optional?: boolean;
  // The rule of the kind of data (decision 20): its length, the characters it takes, its keyboard and its counter.
  kind?: FieldKind;
  // The field's error, said in the field: an icon, a thick indigo border and this text, read out by TalkBack.
  // Never red (the onboarding's rule).
  error?: string | null;
  // false: the field is marked (border and icon) but its error line goes elsewhere, under a whole row.
  showErrorText?: boolean;
  // A line of help under the field when there is no error («Se guarda como …»).
  supporting?: string | null;
  // An icon at the end (the calendar of the date).
  trailing?: ReactNode;
  // Something inside the field before the text (the country code of a phone). The label stays raised.
  leading?: ReactNode;
  // The whole field opens something instead of taking text (the date picker).
  onPressField?: () => void;
};

// Material 3 outlined text field: 56 dp, the label inside and on the border once there is text or focus.
export function TextField({
  label,
  inputRef,
  required,
  optional,
  kind,
  error,
  showErrorText = true,
  supporting,
  trailing,
  leading,
  onPressField,
  style,
  onFocus,
  onBlur,
  editable = true,
  value,
  placeholder,
  onChangeText,
  maxLength,
  keyboardType,
  ...props
}: TextFieldProps) {
  const rule = kind ? FIELD_RULES[kind] : null;
  const counter = kind ? counterText(kind, value ?? '') : null;
  const atLimit = !!rule && rule.counter === 'near' && !!counter;
  const styles = useStyles();
  const { colors } = useTheme();
  const notch = useSurfaceColor();
  const [focused, setFocused] = useState(false);
  // Inside a Form, the keyboard's key says «Siguiente» and moves on, or «Listo» in the last field (decision 16).
  const formKey = useFormKey(focused);
  const keyProps = formKey && !props.multiline ? formKey : {};
  // With an example inside, the label stays up from the start and does not move when touched (Material 3, decision 21).
  const raised = focused || !!value || !!placeholder || !!onPressField || !!leading;
  const help = error ? (showErrorText ? error : null) : supporting;
  const field = (
    <View style={[styles.field, focused && styles.fieldFocused, !!error && styles.fieldError, !editable && styles.fieldDisabled]}>
      <Text numberOfLines={1} style={[styles.label, raised ? [styles.labelRaised, { backgroundColor: notch }] : styles.labelResting, (focused || !!error) && styles.labelActive]}>
        {label}
        {required && <Text style={styles.required}> *</Text>}
        {optional && <Text style={styles.optionalInLabel}> (opcional)</Text>}
      </Text>
      {leading}
      <TextInput
        ref={inputRef}
        accessibilityLabel={optional ? `${label}, opcional` : label}
        accessibilityHint={error ?? undefined}
        placeholder={raised ? placeholder : undefined}
        placeholderTextColor={colors.muted}
        editable={editable && !onPressField}
        value={value}
        maxLength={maxLength ?? rule?.max}
        keyboardType={keyboardType ?? (rule && rule.keyboard !== 'default' ? rule.keyboard : undefined)}
        onChangeText={onChangeText && ((t) => onChangeText(rule ? rule.clean(t) : t))}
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
        {...keyProps}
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
      {help || counter ? (
        <View style={styles.supportingRow}>
          <Text accessibilityLiveRegion={error ? 'polite' : 'none'} style={[styles.supporting, styles.supportingMain, !!error && styles.supportingError]}>
            {help ?? (atLimit ? `Máximo ${rule.max} letras.` : '')}
          </Text>
          {counter ? (
            <Text accessibilityLabel={`${value?.length ?? 0} de ${rule!.max} letras`} style={styles.supporting}>
              {counter}
            </Text>
          ) : null}
        </View>
      ) : null}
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
// visible and 48 dp of touch area; in a sheet's footer, 48 dp visible; beside an outlined field, as tall as the field
// (56 dp, decision 21).
export function Button({
  title,
  onPress,
  disabled,
  kind = 'primary',
  size = 'regular',
  icon,
  accessibilityLabel,
  accessibilityHint,
  edge,
}: {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  kind?: ButtonKind;
  // «end»: a text button at the end of a row ends its word where the row's values end; the touch area stays
  // 48 dp (decision 19 of v1-resto-de-pantallas).
  edge?: 'end';
  size?: 'regular' | 'sheet' | 'field';
  icon?: ReactNode;
  accessibilityLabel?: string;
  accessibilityHint?: string;
}) {
  const styles = useStyles();
  const { type } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? (icon ? title : undefined)} // an icon's glyph is not part of the name
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      hitSlop={size === 'regular' ? TOUCH_SLOP : undefined}
      style={({ pressed }) => [
        styles.button,
        size === 'sheet' && styles.buttonSheet,
        size === 'field' && styles.buttonField,
        kind === 'primary' && styles.primary,
        kind === 'primary' && pressed && styles.primaryPressed,
        kind === 'secondary' && styles.secondary,
        (kind === 'text' || kind === 'danger-text') && styles.textButton,
        edge === 'end' && styles.edgeEnd,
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
      <View style={styles.stepTop}>
        <StepBar step={step} total={total} />
        <Text importantForAccessibility="no" accessibilityElementsHidden style={type.caption}>{`Paso ${step} de ${total}`}</Text>
      </View>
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

const useStyles = makeStyles(({ colors }) => ({
  question: { gap: 4 },
  required: { color: colors.primary },
  optional: { fontFamily: fonts.body, fontSize: 12, color: colors.onSurfaceVariant },
  optionalInLabel: { fontFamily: fonts.body, fontSize: 11, color: colors.onSurfaceVariant },
  fieldWrap: { gap: space.error },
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
  supportingRow: { flexDirection: 'row', gap: 8 },
  supportingMain: { flex: 1 },
  supporting: { fontFamily: fonts.body, fontSize: 12, lineHeight: 16, color: colors.onSurfaceVariant, paddingHorizontal: 16 },
  supportingError: { fontFamily: fonts.bodySemi, color: colors.onSurface },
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
  buttonField: { minHeight: sizes.field },
  primary: { backgroundColor: colors.primary },
  primaryPressed: { backgroundColor: colors.primaryPressed },
  primaryText: { color: colors.onPrimary },
  secondary: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.outline },
  secondaryText: { color: colors.primary },
  textButton: { backgroundColor: 'transparent', paddingHorizontal: 12 },
  edgeEnd: { marginRight: -12 }, // the text button's own padding
  danger: { backgroundColor: colors.error },
  textButtonText: { color: colors.link, fontFamily: fonts.bodySemi, fontSize: 14 },
  dangerText: { color: colors.error, fontFamily: fonts.bodySemi, fontSize: 14 }, // «Borrar mi cuenta»
  pressed: { opacity: 0.88 },
  disabled: { opacity: 0.38 },
  steps: { flexDirection: 'row', gap: 6 },
  stepBar: { flex: 1, height: 4, borderRadius: 4, backgroundColor: colors.lavender },
  stepBarOn: { backgroundColor: colors.primary },
  stepHeader: { gap: 8, marginBottom: 4 },
  stepTop: { gap: 6, marginBottom: 8 }, // with the header's 8: 16 from «Paso 1 de 2» to the title (decision 21)
  footer: { paddingTop: 12, paddingBottom: 18, paddingHorizontal: sizes.screenPadding, gap: 8, borderTopWidth: 1, borderTopColor: colors.outlineVariant, backgroundColor: colors.surface },
  missing: { minHeight: sizes.touch, flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center' },
  missingText: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: colors.text2, flexShrink: 1 },
}));
