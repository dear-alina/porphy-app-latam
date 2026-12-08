import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, fonts, shadow, sizes, type } from './theme';

// A sheet from the bottom, as in the prototype: radius on top, the grab bar, the title and its line, the
// content scrolling, and a footer that stays in view. Tapping outside or the back button closes it.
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
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.backdrop}>
        <Pressable accessible={false} style={StyleSheet.absoluteFill} onPress={onClose} />
        <View accessibilityViewIsModal style={styles.sheet}>
          <View style={styles.grab} />
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.body}>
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
          </ScrollView>
          {footer && <View style={styles.footer}>{footer}</View>}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

// The two buttons at the foot of a sheet, side by side, or a single one.
export function SheetButton({ title, onPress, kind = 'primary', disabled }: { title: string; onPress: () => void; kind?: 'primary' | 'secondary' | 'danger'; disabled?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.button, styles[kind], disabled && styles.disabled, pressed && !disabled && styles.pressed]}
    >
      <Text style={[type.button, kind === 'primary' ? styles.onPrimary : kind === 'danger' ? styles.dangerText : styles.secondaryText]}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(20,16,40,0.32)' },
  sheet: { maxHeight: '88%', backgroundColor: colors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingTop: 10, ...shadow.sheet },
  grab: { width: 38, height: 5, borderRadius: 4, backgroundColor: colors.lineStrong, alignSelf: 'center', marginBottom: 12 },
  body: { paddingHorizontal: sizes.screenPadding, paddingBottom: 16, gap: 12 },
  head: { gap: 4 },
  subtitle: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: colors.muted },
  footer: { flexDirection: 'row', gap: 10, paddingHorizontal: sizes.screenPadding, paddingTop: 12, paddingBottom: 20, borderTopWidth: 1, borderTopColor: colors.line },
  button: { flex: 1, minHeight: sizes.sheetButton, borderRadius: 12, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12 },
  primary: { backgroundColor: colors.primary },
  secondary: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  danger: { backgroundColor: colors.crimson },
  disabled: { backgroundColor: colors.lilac, borderColor: colors.lilac },
  pressed: { opacity: 0.85 },
  onPrimary: { color: colors.onPrimary },
  secondaryText: { color: colors.primary },
  dangerText: { color: colors.onPrimary },
});
