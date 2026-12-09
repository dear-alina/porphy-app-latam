import { Feather } from '@expo/vector-icons';
import { useState, type ComponentRef, type ReactNode, type RefObject } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import { colors, fonts, radii, shadow, sizes, type } from './theme';

// The form pieces of the prototype's «details» screen (concept-narrative.html). Text follows the
// phone's font size (RNF-19); every target is at least 44 px.

// A field label above its control: `*` for required, a muted «opcional» line for optional ones.
export function Question({ children, hint, required, optional }: { children: ReactNode; hint?: string; required?: boolean; optional?: boolean }) {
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

export type TextFieldRef = ComponentRef<typeof TextInput>;

export function TextField({ label, style, inputRef, onFocus, onBlur, editable = true, ...props }: TextInputProps & { label: string; inputRef?: RefObject<TextFieldRef | null> }) {
  const [focused, setFocused] = useState(false);
  return (
    <TextInput
      ref={inputRef}
      accessibilityLabel={label}
      placeholderTextColor={colors.muted}
      editable={editable}
      onFocus={(e) => {
        setFocused(true);
        onFocus?.(e);
      }}
      onBlur={(e) => {
        setFocused(false);
        onBlur?.(e);
      }}
      style={[styles.input, focused && styles.inputFocused, !editable && styles.inputDisabled, style]}
      {...props}
    />
  );
}

// `swatch`: a color square before the label, always with its name (never the color alone).
type Option<T extends string> = { value: T; label: string; swatch?: string };

// One answer out of a few: a lavender track, the chosen segment in indigo with its check.
export function Segmented<T extends string>({ label, options, value, onChange }: { label: string; options: readonly Option<T>[]; value: T | null; onChange: (v: T) => void }) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={styles.segmented}>
      {options.map((o, i) => {
        const on = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="radio"
            accessibilityState={{ selected: on }}
            onPress={() => onChange(o.value)}
            style={[styles.segment, i > 0 && styles.segmentDivider, on && styles.segmentOn]}>
            {on && <Feather name="check" size={14} color={colors.onPrimary} />}
            {o.swatch && <View style={[styles.swatch, { backgroundColor: o.swatch }]} />}
            <Text style={[type.control, styles.segmentText, on && styles.segmentTextOn]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

// A pill that can be on or off (multi-select, or a single toggle like «No lo recuerdo»).
export function Chip({ label, on, onPress, role = 'checkbox' }: { label: string; on: boolean; onPress: () => void; role?: 'checkbox' | 'button' }) {
  return (
    <Pressable accessibilityRole={role} accessibilityState={role === 'checkbox' ? { checked: on } : { selected: on }} onPress={onPress} hitSlop={2} style={[styles.chip, on && styles.chipOn]}>
      {on && <Feather name="check" size={14} color={colors.link} />}
      <Text style={[type.control, on && styles.chipTextOn]}>{label}</Text>
    </Pressable>
  );
}

export function Chips<T extends string>({ label, options, value, onChange }: { label: string; options: readonly Option<T>[]; value: readonly T[]; onChange: (v: T[]) => void }) {
  return (
    <View accessibilityLabel={label} style={styles.row}>
      {options.map((o) => {
        const on = value.includes(o.value);
        return <Chip key={o.value} label={o.label} on={on} onPress={() => onChange(on ? value.filter((v) => v !== o.value) : [...value, o.value])} />;
      })}
    </View>
  );
}

// «Yo soy el usuario»: a 56 px card, checked on the right when chosen.
export function RoleCard({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="radio" accessibilityState={{ selected }} onPress={onPress} style={[styles.roleCard, selected && styles.roleCardOn]}>
      <Text style={[type.body, styles.roleText]}>{label}</Text>
      {selected && <Feather name="check" size={18} color={colors.primary} />}
    </Pressable>
  );
}

// A borderless indigo row with a chevron (the caregiver option of the prototype).
export function LinkRow({ label, selected, onPress }: { label: string; selected?: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="radio" accessibilityState={{ selected: !!selected }} onPress={onPress} style={styles.linkRow}>
      <Text style={styles.linkRowText}>{label}</Text>
      <Feather name="chevron-right" size={18} color={colors.primary} />
    </Pressable>
  );
}

// A bordered row with a checkbox, a bold title and optional help text.
export function Checkbox({ label, help, checked, onChange }: { label: string; help?: string; checked: boolean; onChange: (v: boolean) => void }) {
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

type ButtonKind = 'primary' | 'secondary' | 'text' | 'danger';

export function Button({
  title,
  onPress,
  disabled,
  kind = 'primary',
  size = 'regular',
  icon,
}: {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  kind?: ButtonKind;
  size?: 'regular' | 'sheet';
  icon?: ReactNode;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        size === 'sheet' && styles.buttonSheet,
        kind === 'primary' && styles.primary,
        kind === 'primary' && !disabled && shadow.primary,
        kind === 'primary' && pressed && styles.primaryPressed,
        kind === 'secondary' && styles.secondary,
        kind === 'text' && styles.textButton,
        kind === 'danger' && styles.danger,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}>
      {icon}
      <Text style={[type.button, kind === 'primary' || kind === 'danger' ? styles.primaryText : kind === 'secondary' ? styles.secondaryText : styles.textButtonText]}>{title}</Text>
    </Pressable>
  );
}

// One 4 px bar per step; the number is only for screen readers.
export function StepBar({ step, total }: { step: number; total: number }) {
  return (
    <View accessible accessibilityLabel={`Paso ${step} de ${total}`} style={styles.steps}>
      {Array.from({ length: total }, (_, i) => (
        <View key={i} style={[styles.stepBar, i < step && styles.stepBarOn]} />
      ))}
    </View>
  );
}

export function StepHeader({ step, total, title, subtitle }: { step: number; total: number; title: string; subtitle: string }) {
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
  return <View style={styles.footer}>{children}</View>;
}

// «Falta: …» in ink, never in an error colour; it takes the focus to the first missing field.
export function MissingLine({ text, onPress }: { text: string | null; onPress: () => void }) {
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
  return (
    <View style={styles.note}>
      {done && <Feather name="check-circle" size={16} color={colors.primary} />}
      <Text style={[type.body, styles.noteText]}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  question: { gap: 4 },
  required: { color: colors.primary },
  input: {
    minHeight: sizes.field,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.control,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: colors.surface,
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.text,
  },
  inputFocused: { borderColor: colors.primary, borderWidth: 2, paddingHorizontal: 11 },
  inputDisabled: { backgroundColor: 'rgba(0,0,0,0.04)', color: colors.muted },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  segmented: { flexDirection: 'row', minHeight: sizes.button, backgroundColor: colors.soft, borderWidth: 1, borderColor: colors.line, borderRadius: radii.control, overflow: 'hidden' },
  segment: { flex: 1, flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8, paddingVertical: 10 },
  segmentDivider: { borderLeftWidth: 1, borderLeftColor: colors.line },
  segmentOn: { backgroundColor: colors.primary },
  swatch: { width: 10, height: 10, borderRadius: 3 },
  segmentText: { textAlign: 'center', color: colors.text },
  segmentTextOn: { color: colors.onPrimary },
  chip: { minHeight: 40, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, borderRadius: radii.pill, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  chipOn: { backgroundColor: colors.chosen, borderWidth: 2, borderColor: colors.primary, paddingHorizontal: 13 },
  chipTextOn: { color: colors.title },
  roleCard: { minHeight: sizes.roleCard, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, borderRadius: radii.card, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  roleCardOn: { backgroundColor: colors.chosen, borderWidth: 2, borderColor: colors.primary, paddingHorizontal: 15 },
  roleText: { fontFamily: fonts.bodySemi, flex: 1 },
  linkRow: { minHeight: sizes.button, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 4 },
  linkRowText: { fontFamily: fonts.bodyMedium, fontSize: 14, color: colors.primary, flex: 1 },
  checkRow: { minHeight: sizes.button, flexDirection: 'row', gap: 12, alignItems: 'flex-start', paddingVertical: 10, paddingHorizontal: 12, borderWidth: 1, borderColor: colors.line, borderRadius: radii.control, backgroundColor: colors.surface },
  checkRowOn: { borderColor: colors.lilac, backgroundColor: colors.soft },
  box: { width: 18, height: 18, marginTop: 1, borderRadius: 4, borderWidth: 1.5, borderColor: colors.border, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface },
  boxOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  checkBody: { flex: 1, gap: 2 },
  checkLabel: { fontFamily: fonts.bodySemi },
  button: { minHeight: sizes.button, borderRadius: radii.control, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16, paddingVertical: 13 },
  buttonSheet: { minHeight: sizes.sheetButton },
  primary: { backgroundColor: colors.primary },
  primaryPressed: { backgroundColor: colors.primaryPressed },
  primaryText: { color: colors.onPrimary },
  secondary: { backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.line },
  secondaryText: { color: colors.primary },
  textButton: { backgroundColor: 'transparent' },
  danger: { backgroundColor: colors.crimson }, // an action that erases and cannot be undone
  textButtonText: { color: colors.link, fontFamily: fonts.bodySemi, fontSize: 14 },
  pressed: { transform: [{ scale: 0.98 }] },
  disabled: { opacity: 0.4, elevation: 0, shadowOpacity: 0 },
  steps: { flexDirection: 'row', gap: 6 },
  stepBar: { flex: 1, height: 4, borderRadius: 4, backgroundColor: colors.lavender },
  stepBarOn: { backgroundColor: colors.primary },
  stepHeader: { gap: 8, marginBottom: 4 },
  footer: { paddingTop: 12, paddingBottom: 18, paddingHorizontal: sizes.screenPadding, gap: 8, borderTopWidth: 1, borderTopColor: colors.line, backgroundColor: colors.surface },
  missing: { minHeight: 32, flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center' },
  missingText: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: colors.text2, flexShrink: 1 },
  note: { flexDirection: 'row', gap: 8, alignItems: 'flex-start', backgroundColor: colors.soft, borderWidth: 1, borderColor: colors.lilac, borderRadius: radii.control, paddingVertical: 10, paddingHorizontal: 12 },
  noteText: { flex: 1 },
});
