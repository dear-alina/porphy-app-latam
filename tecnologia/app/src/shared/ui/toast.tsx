import { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from './theme';

export type ToastAction = { label: string; onPress: () => void };

// A short notice that leaves by itself, as in the prototype. It is also read out to screen readers, since
// it may appear far from where the person is (RNF-19). With an action («Deshacer») it stays 5 seconds.
export function useToast(duration = 2600) {
  const [toast, setToast] = useState<{ message: string; action: ToastAction | null } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);
  const hide = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    setToast(null);
  }, []);
  const show = useCallback(
    (text: string, action: ToastAction | null = null) => {
      setToast({ message: text, action });
      AccessibilityInfo.announceForAccessibility(text);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setToast(null), action ? 5000 : duration);
    },
    [duration],
  );
  return { message: toast?.message ?? null, action: toast?.action ?? null, show, hide };
}

export function Toast({ message, action, onAction }: { message: string | null; action?: ToastAction | null; onAction?: () => void }) {
  if (!message) return null;
  return (
    <View pointerEvents="box-none" style={styles.wrap}>
      <View accessibilityLiveRegion="polite" style={styles.toast}>
        <Text style={styles.text}>{message}</Text>
        {action && (
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              action.onPress();
              onAction?.();
            }}
            hitSlop={8}
            style={styles.action}
          >
            <Text style={styles.actionText}>{action.label}</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', top: 8, left: 16, right: 16, alignItems: 'center', zIndex: 25 },
  toast: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: colors.toast, borderRadius: 12, paddingVertical: 10, paddingHorizontal: 16 },
  text: { fontFamily: fonts.bodySemi, fontSize: 13, lineHeight: 18, color: colors.onPrimary, textAlign: 'center', flexShrink: 1 },
  action: { minHeight: 32, justifyContent: 'center' },
  actionText: { fontFamily: fonts.bodyBold, fontSize: 13, color: '#FFC905' },
});
