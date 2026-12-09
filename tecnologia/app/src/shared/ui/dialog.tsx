import type { ReactNode } from 'react';
import { ActivityIndicator, Modal, Pressable, Text, View } from 'react-native';
import { SurfaceContext } from './surface';
import { fonts, makeStyles, radii, sizes, useTheme } from './theme';

export type DialogAction = { label: string; onPress: () => void; kind?: 'text' | 'danger' };

// Material 3 dialog: 28 dp corners on surfaceContainerHigh, a title, its supporting text and the actions as
// 48 dp text buttons. With `progress`, a circular indicator and no actions; with `dismissible={false}`,
// tapping outside and the back button do nothing.
export function Dialog({
  visible,
  title,
  text,
  children,
  actions = [],
  onDismiss,
  dismissible = true,
  progress,
}: {
  visible: boolean;
  title: string;
  text?: string;
  children?: ReactNode;
  actions?: readonly DialogAction[];
  onDismiss?: () => void;
  dismissible?: boolean;
  progress?: boolean;
}) {
  const styles = useStyles();
  const { colors, type } = useTheme();
  const dismiss = () => {
    if (dismissible) onDismiss?.();
  };
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={dismiss}>
      <View style={styles.backdrop}>
        <Pressable accessible={false} style={styles.scrim} onPress={dismiss} />
        <SurfaceContext.Provider value="surfaceContainerHigh">
          <View
            accessibilityViewIsModal
            accessible={progress}
            accessibilityRole={progress ? 'progressbar' : undefined}
            accessibilityLabel={progress ? title : undefined}
            accessibilityState={progress ? { busy: true } : undefined}
            style={styles.dialog}>
            {progress && <ActivityIndicator size="large" color={colors.primary} accessibilityLabel={title} style={styles.progress} />}
            <Text accessibilityRole="header" style={[type.sheetTitle, styles.title, progress && styles.center]}>
              {title}
            </Text>
            {text ? <Text style={[type.body, styles.text]}>{text}</Text> : null}
            {children}
            {actions.length > 0 && (
              <View style={styles.actions}>
                {actions.map((a) => (
                  <Pressable key={a.label} accessibilityRole="button" onPress={a.onPress} style={({ pressed }) => [styles.action, pressed && styles.pressed]}>
                    <Text style={[styles.actionText, a.kind === 'danger' && styles.danger]}>{a.label}</Text>
                  </Pressable>
                ))}
              </View>
            )}
          </View>
        </SurfaceContext.Provider>
      </View>
    </Modal>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  backdrop: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: colors.scrim },
  scrim: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  dialog: { backgroundColor: colors.surfaceContainerHigh, borderRadius: radii.sheet, padding: 24, gap: 16 },
  progress: { alignSelf: 'center' },
  title: { color: colors.onSurface },
  center: { textAlign: 'center' },
  text: { color: colors.onSurfaceVariant },
  actions: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-end', gap: 8 },
  action: { minHeight: sizes.touch, minWidth: sizes.touch, justifyContent: 'center', paddingHorizontal: 12, borderRadius: radii.control },
  pressed: { backgroundColor: colors.surfaceContainer },
  actionText: { fontFamily: fonts.bodySemi, fontSize: 14, color: colors.link },
  danger: { color: colors.error },
}));
