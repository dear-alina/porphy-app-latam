import { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from './theme';

// A short notice that leaves by itself, as in the prototype. It is also read out to screen readers, since
// it may appear far from where the person is (RNF-19).
export function useToast(duration = 2600) {
  const [message, setMessage] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);
  const show = useCallback(
    (text: string) => {
      setMessage(text);
      AccessibilityInfo.announceForAccessibility(text);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setMessage(null), duration);
    },
    [duration],
  );
  return { message, show };
}

export function Toast({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <View pointerEvents="none" style={styles.wrap}>
      <View accessibilityLiveRegion="polite" style={styles.toast}>
        <Text style={styles.text}>{message}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', top: 8, left: 16, right: 16, alignItems: 'center', zIndex: 25 },
  toast: { backgroundColor: colors.toast, borderRadius: 12, paddingVertical: 10, paddingHorizontal: 16 },
  text: { fontFamily: fonts.bodySemi, fontSize: 13, lineHeight: 18, color: colors.onPrimary, textAlign: 'center' },
});
