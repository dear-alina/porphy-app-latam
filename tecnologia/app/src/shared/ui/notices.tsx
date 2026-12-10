import { Feather } from '@expo/vector-icons';
import type { ComponentProps, ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';
import { fonts, makeStyles, radii, sizes, space, useTheme } from './theme';

// The notices in three levels (decision 16 of v1-perfil-y-cuenta). Each one looks different from the content
// and from the others by its shape and size, never by color alone, and none is red.

type IconName = ComponentProps<typeof Feather>['name'];

// Level 1, help: what explains a field or a section. Small text with an «i», no box. `done`: a green ✓
// instead («Entraste con …»).
export function Hint({ children, done }: { children: ReactNode; done?: boolean }) {
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <View style={styles.hint}>
      <Feather name={done ? 'check' : 'info'} size={16} color={done ? colors.successInk : colors.onSurfaceVariant} style={styles.hintIcon} accessibilityElementsHidden importantForAccessibility="no" />
      <Text style={styles.hintText}>{children}</Text>
    </View>
  );
}

// Level 2, a missing or wrong datum: right under its field or group, with an alert icon. TalkBack reads it
// when it appears.
export function FieldError({ children }: { children: ReactNode }) {
  const styles = useStyles();
  const { colors, scheme } = useTheme();
  const ink = scheme === 'dark' ? colors.link : colors.primary;
  return (
    <View accessibilityLiveRegion="polite" style={styles.error}>
      <Feather name="alert-circle" size={16} color={ink} accessibilityElementsHidden importantForAccessibility="no" />
      <Text style={[styles.errorText, { color: ink }]}>{children}</Text>
    </View>
  );
}

// The first sentence goes in bold: «No hay conexión.» then the rest.
export function splitFirstSentence(text: string): [string, string] {
  const at = text.search(/[.!?](\s|$)/);
  if (at === -1 || at === text.length - 1) return [text, ''];
  return [text.slice(0, at + 1), text.slice(at + 1).trim()];
}

// Level 3, a notice that asks for something to go on (no connection, a link that no longer works, new terms):
// an icon in a circle, the first sentence in bold and, when there is something to do, its button. It stays
// until it is solved; the screen removes it.
export function Banner({ text, icon = 'alert-circle', action }: { text: string; icon?: IconName; action?: { label: string; onPress: () => void } }) {
  const styles = useStyles();
  const { colors } = useTheme();
  const [lead, rest] = splitFirstSentence(text);
  return (
    <View style={styles.banner}>
      <View accessible accessibilityRole="alert" accessibilityLiveRegion="polite" accessibilityLabel={text} style={styles.bannerBody}>
        <View style={styles.bannerIcon}>
          <Feather name={icon} size={18} color={colors.onPrimary} accessibilityElementsHidden importantForAccessibility="no" />
        </View>
        <Text style={styles.bannerText}>
          <Text style={styles.bannerLead}>{lead}</Text>
          {rest ? `\n${rest}` : ''}
        </Text>
      </View>
      {action && (
        <Pressable accessibilityRole="button" onPress={action.onPress} style={styles.bannerAction}>
          <Text style={styles.bannerActionText}>{action.label}</Text>
        </Pressable>
      )}
    </View>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  hint: { flexDirection: 'row', gap: 6, alignItems: 'flex-start' },
  hintIcon: { marginTop: 1 },
  hintText: { flex: 1, fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: colors.onSurfaceVariant },
  error: { flexDirection: 'row', gap: 6, alignItems: 'center', marginTop: space.error, paddingHorizontal: 4 },
  errorText: { flexShrink: 1, fontFamily: fonts.bodySemi, fontSize: 13, lineHeight: 18 },
  banner: { backgroundColor: colors.secondaryContainer, borderRadius: radii.card, paddingTop: 14, paddingBottom: 4, paddingHorizontal: 14, gap: 2 },
  bannerBody: { flexDirection: 'row', gap: 12, alignItems: 'flex-start', paddingBottom: 10 },
  bannerIcon: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  bannerText: { flex: 1, fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.onSecondaryContainer },
  bannerLead: { fontFamily: fonts.bodySemi },
  bannerAction: { alignSelf: 'flex-end', minHeight: sizes.touch, justifyContent: 'center', paddingHorizontal: 10, marginTop: -10 },
  bannerActionText: { fontFamily: fonts.displayBold, fontSize: 14, color: colors.primary },
}));
