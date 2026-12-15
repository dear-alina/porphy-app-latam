import { Feather } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';
import { fonts, makeStyles, radii, sizes, useTheme } from './theme';

// A folding card (decision 18 of v1-resto-de-pantallas): a row of 48 dp or more with the title, a one-line summary
// and an arrow; open, its content goes below. TalkBack reads the title, the summary and whether it is open.
export function Accordion({
  title,
  summary,
  open,
  onToggle,
  disabled,
  disabledHint,
  children,
}: {
  title: string;
  summary: string;
  open: boolean;
  onToggle: () => void;
  disabled?: boolean;
  disabledHint?: string;
  children?: ReactNode;
}) {
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${title}. ${summary}`}
        accessibilityState={{ expanded: open, disabled: !!disabled }}
        accessibilityHint={disabled ? disabledHint : undefined}
        disabled={disabled}
        onPress={onToggle}
        style={({ pressed }) => [styles.head, pressed && styles.pressed, disabled && styles.disabled]}>
        <View style={styles.text}>
          <Text accessibilityRole="header" style={styles.title}>
            {title}
          </Text>
          <Text numberOfLines={1} style={styles.summary}>
            {summary}
          </Text>
        </View>
        <Feather name={open ? 'chevron-up' : 'chevron-down'} size={22} color={colors.onSurfaceVariant} />
      </Pressable>
      {open && <View style={styles.body}>{children}</View>}
    </View>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  card: { borderWidth: 1, borderColor: colors.outlineVariant, borderRadius: radii.card, paddingHorizontal: 16, backgroundColor: colors.surface },
  head: { minHeight: sizes.touch + 16, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  pressed: { opacity: 0.8 },
  disabled: { opacity: 0.5 },
  text: { flex: 1, gap: 2 },
  title: { fontFamily: fonts.bodyBold, fontSize: 16, lineHeight: 22, color: colors.onSurface },
  summary: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: colors.onSurfaceVariant },
  body: { paddingBottom: 12, gap: 4 }, // as the Card's content
}));
