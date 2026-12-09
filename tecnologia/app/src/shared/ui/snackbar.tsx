import { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Pressable, Text, View } from 'react-native';
import { fonts, makeStyles, radii, sizes } from './theme';

export type SnackbarAction = { label: string; onPress: () => void };

// Material 3 snackbar: a short notice at the bottom, above the tab bar, that leaves by itself. It is read
// out to screen readers, since it may appear far from where the person is (RNF-19). With an action
// («Deshacer», «Reintentar») it stays 5 seconds.
export function useSnackbar(duration = 2600) {
  const [snack, setSnack] = useState<{ message: string; action: SnackbarAction | null } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  const hide = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    setSnack(null);
  }, []);
  const show = useCallback(
    (text: string, action: SnackbarAction | null = null) => {
      setSnack({ message: text, action });
      AccessibilityInfo.announceForAccessibility(text);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setSnack(null), action ? 5000 : duration);
    },
    [duration],
  );
  return { message: snack?.message ?? null, action: snack?.action ?? null, show, hide };
}

export function Snackbar({ message, action, onAction }: { message: string | null; action?: SnackbarAction | null; onAction?: () => void }) {
  const styles = useStyles();
  if (!message) return null;
  return (
    <View pointerEvents="box-none" style={styles.wrap}>
      <View accessibilityLiveRegion="polite" style={styles.snackbar}>
        <Text style={styles.text}>{message}</Text>
        {action && (
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              action.onPress();
              onAction?.();
            }}
            style={styles.action}>
            <Text style={styles.actionText}>{action.label}</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  wrap: { position: 'absolute', bottom: 12, left: 12, right: 12, zIndex: 25 },
  snackbar: { minHeight: sizes.touch, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.inverseSurface, borderRadius: radii.control, paddingLeft: 16, paddingRight: 8, paddingVertical: 4 },
  text: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.inverseOnSurface, flex: 1, paddingVertical: 10 },
  action: { minHeight: sizes.touch, justifyContent: 'center', paddingHorizontal: 8 },
  actionText: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.inversePrimary },
}));
