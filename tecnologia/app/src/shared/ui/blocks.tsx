import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { Children, Fragment, type ComponentProps, type ReactNode } from 'react';
import { Pressable, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { fonts, makeStyles, radii, sizes, useTheme, type Colors } from './theme';

// The prototype's pieces that several screens repeat (decision 20 of v1-resto-de-pantallas): the tinted icon
// square, the card of rows split by lines, the small-caps label, the tag and the «i» box.

// The icons of the prototype with their pair in @expo/vector-icons: Feather, and two from Material Community.
type FeatherName = ComponentProps<typeof Feather>['name'];
export type AppIconName = FeatherName | 'pill' | 'stethoscope';

export function AppIcon({ name, size = 18, color }: { name: AppIconName; size?: number; color: string }) {
  const hidden = { accessibilityElementsHidden: true, importantForAccessibility: 'no' } as const;
  if (name === 'pill' || name === 'stethoscope') return <MaterialCommunityIcons name={name} size={size + 2} color={color} {...hidden} />;
  return <Feather name={name} size={size} color={color} {...hidden} />;
}

// Each destination keeps its color on every screen: the drug lookup violet, the light amber, the community teal,
// «Mi porfiria» orange, the emergency card crimson on white.
export type IconTone = 'neutral' | 'drug' | 'light' | 'community' | 'type' | 'emergency' | 'onCrimson' | 'plain';

const toneColors = (c: Colors, tone: IconTone): { bg: string; ink: string } =>
  ({
    neutral: { bg: c.lavender, ink: c.link },
    drug: { bg: c.tintDrug, ink: c.tintDrugInk },
    light: { bg: c.tintLight, ink: c.tintLightInk },
    community: { bg: c.tintCommunity, ink: c.tintCommunityInk },
    type: { bg: c.tintType, ink: c.tintTypeInk },
    emergency: { bg: c.surface, ink: c.crimson },
    onCrimson: { bg: '#FFFFFF', ink: '#9C172D' }, // on the filled row, the same in light and dark
    plain: { bg: c.surface, ink: c.link },
  })[tone];

// A 36 dp square with rounded corners and the icon in the tone's ink.
export function IconBox({ icon, tone = 'neutral', size = 36 }: { icon: AppIconName; tone?: IconTone; size?: number }) {
  const { colors } = useTheme();
  const { bg, ink } = toneColors(colors, tone);
  return (
    <View style={{ width: size, height: size, borderRadius: 10, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
      <AppIcon name={icon} size={Math.round(size / 2)} color={ink} />
    </View>
  );
}

// The label over a group, in small caps (.sec-label).
export function SectionLabel({ children, style }: { children: string; style?: StyleProp<ViewStyle> }) {
  const { type } = useTheme();
  return (
    <View style={style}>
      <Text accessibilityRole="header" style={type.section}>
        {children}
      </Text>
    </View>
  );
}

// A card whose rows are split by a line (.hm-list, the grouped card of «Mis avisos»). Any child is a row.
export function GroupCard({ children, accessibilityLabel }: { children: ReactNode; accessibilityLabel?: string }) {
  const styles = useStyles();
  const rows = Children.toArray(children);
  return (
    <View accessibilityLabel={accessibilityLabel} style={styles.group}>
      {rows.map((row, i) => (
        <Fragment key={i}>
          {i > 0 && <View style={styles.divider} />}
          {row}
        </Fragment>
      ))}
    </View>
  );
}

// A row of a GroupCard: the icon square, a title and a line under it, and what goes at the end (a chevron when it
// opens something). Without `onPress` it is plain text.
export function GroupRow({
  icon,
  tone,
  title,
  subtitle,
  onPress,
  trailing,
  accessibilityHint,
}: {
  icon?: AppIconName;
  tone?: IconTone;
  title: string;
  subtitle?: string | null;
  onPress?: () => void;
  trailing?: ReactNode;
  accessibilityHint?: string;
}) {
  const styles = useStyles();
  const { colors, type } = useTheme();
  const body = (
    <>
      {icon && <IconBox icon={icon} tone={tone} />}
      <View style={styles.rowBody}>
        <Text style={type.question}>{title}</Text>
        {!!subtitle && <Text style={type.hint}>{subtitle}</Text>}
      </View>
      {trailing ?? (onPress && <Feather name="chevron-right" size={18} color={colors.muted} accessibilityElementsHidden importantForAccessibility="no" />)}
    </>
  );
  if (!onPress) return <View style={styles.row}>{body}</View>;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={subtitle ? `${title}. ${subtitle}` : title} accessibilityHint={accessibilityHint} onPress={onPress} style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}>
      {body}
    </Pressable>
  );
}

// A small tag (a state, a class, «Apuntado»). It never carries its meaning by color alone: it always has its text.
export type TagTone = 'outline' | 'lavender' | 'grey' | 'success' | 'amber' | 'danger';

export function TagChip({ label, tone = 'lavender', dot }: { label: string; tone?: TagTone; dot?: boolean }) {
  const styles = useStyles();
  const { colors } = useTheme();
  const ink = { outline: colors.link, lavender: colors.onSecondaryContainer, grey: colors.text2, success: colors.successInk, amber: colors.calLowInk, danger: colors.crimson }[tone];
  const bg = { outline: 'transparent', lavender: colors.lavender, grey: colors.soft, success: colors.successSoft, amber: colors.calLow, danger: colors.dangerSoft }[tone];
  return (
    <View style={[styles.tag, { backgroundColor: bg }, tone === 'outline' && { borderWidth: 1, borderColor: colors.link }, tone === 'grey' && { borderWidth: 1, borderColor: colors.line }]}>
      {dot && <View style={[styles.tagDot, { backgroundColor: ink }]} />}
      <Text numberOfLines={1} style={[styles.tagText, { color: ink }]}>
        {label}
      </Text>
    </View>
  );
}

// A box that explains or warns, inside the content: lavender with an «i», or amber with a triangle. It is not
// one of the three notice levels (notices.tsx): it is content, and it stays.
export function InfoBox({ tone = 'lavender', title, children, icon }: { tone?: 'lavender' | 'amber'; title?: string; children?: ReactNode; icon?: AppIconName | null }) {
  const styles = useStyles();
  const { colors } = useTheme();
  const amber = tone === 'amber';
  const ink = amber ? colors.amberInk : colors.text;
  const shown = icon === undefined ? (amber ? 'alert-triangle' : 'info') : icon;
  return (
    <View style={[styles.info, { backgroundColor: amber ? colors.amberSoft : colors.soft }, !amber && { borderWidth: 1, borderColor: colors.line }]}>
      {shown && (
        <View style={styles.infoIcon}>
          <AppIcon name={shown} size={16} color={amber ? colors.amberInk : colors.link} />
        </View>
      )}
      <View style={styles.infoBody}>
        {!!title && <Text style={[styles.infoTitle, { color: ink }]}>{title}</Text>}
        {typeof children === 'string' ? <Text style={[styles.infoText, { color: ink }]}>{children}</Text> : children}
      </View>
    </View>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  group: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: radii.card, overflow: 'hidden' },
  divider: { height: 1, backgroundColor: colors.line, marginLeft: 16 },
  row: { minHeight: sizes.listItem, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12 },
  rowPressed: { backgroundColor: colors.soft },
  rowBody: { flex: 1, gap: 2 },
  tag: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 24, paddingHorizontal: 10, borderRadius: radii.pill },
  tagDot: { width: 6, height: 6, borderRadius: 3 },
  tagText: { fontFamily: fonts.bodySemi, fontSize: 12, lineHeight: 16 },
  info: { flexDirection: 'row', gap: 10, borderRadius: radii.control, padding: 12 },
  infoIcon: { paddingTop: 2 },
  infoBody: { flex: 1, gap: 2 },
  infoTitle: { fontFamily: fonts.bodySemi, fontSize: 14, lineHeight: 19 },
  infoText: { fontFamily: fonts.body, fontSize: 13, lineHeight: 19 },
}));
