import { Feather } from '@expo/vector-icons';
import { useRef, useState, type ComponentProps, type ReactNode } from 'react';
import { AccessibilityInfo, Modal, Pressable, Text, View, useWindowDimensions, type HostInstance } from 'react-native';
import { fonts, makeStyles, radii, sizes, useTheme } from './theme';

type IconName = ComponentProps<typeof Feather>['name'];

// Material 3 pieces besides the form (decision 12 of v1-perfil-y-cuenta): each one 48 dp to tap at least,
// with its role and state for TalkBack, and its state shown by more than color.

// Material 3 icon button: a 24 dp icon in a 48 dp target, always with its name.
export function IconButton({ icon, label, onPress, color }: { icon: IconName; label: string; onPress: () => void; color?: string }) {
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [styles.iconButton, pressed && styles.iconButtonPressed]}>
      <Feather name={icon} size={22} color={color ?? colors.onSurfaceVariant} />
    </Pressable>
  );
}

// Material 3 outlined card: 16 dp corners, a thin outline, no shadow.
export function Card({ children, accessibilityLabel }: { children: ReactNode; accessibilityLabel?: string }) {
  const styles = useStyles();
  return (
    <View accessibilityLabel={accessibilityLabel} style={styles.card}>
      {children}
    </View>
  );
}

// Material 3 switch: a 52 × 32 track; the whole row turns it, and TalkBack reads its name and whether it is
// on. Its effect is immediate: when it needs a confirmation, the caller keeps `value` until it is confirmed.
export function SwitchRow({
  label,
  description,
  value,
  onChange,
  disabled,
}: {
  label: string;
  description?: string | null;
  value: boolean;
  onChange: (next: boolean) => void;
  disabled?: boolean;
}) {
  const styles = useStyles();
  const { colors, type } = useTheme();
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityHint={description ?? undefined}
      accessibilityState={{ checked: value, disabled: !!disabled }}
      disabled={disabled}
      onPress={() => onChange(!value)}
      style={[styles.switchRow, disabled && styles.disabled]}>
      <View style={styles.switchText}>
        <Text style={[type.body, styles.switchLabel]}>{label}</Text>
        {description ? <Text style={type.hint}>{description}</Text> : null}
      </View>
      <View style={[styles.track, value && styles.trackOn]}>
        <View style={[styles.thumb, value && styles.thumbOn]}>
          {value && <Feather name="check" size={16} color={colors.primary} />}
        </View>
      </View>
    </Pressable>
  );
}

export type MenuItem = { label: string; onPress: () => void };

// Material 3 list item, 56 dp: tapping it does its main action, and «Más opciones» (⋮) opens a menu with
// the rest.
export function ListItem({
  title,
  supporting,
  leading,
  onPress,
  menu,
  accessibilityHint,
}: {
  title: string;
  supporting?: string;
  leading?: ReactNode;
  onPress?: () => void;
  menu?: readonly MenuItem[];
  accessibilityHint?: string;
}) {
  const styles = useStyles();
  const { type } = useTheme();
  return (
    <View style={styles.listItem}>
      <Pressable
        accessibilityRole={onPress ? 'button' : undefined}
        accessibilityLabel={supporting ? `${title}, ${supporting}` : title}
        accessibilityHint={accessibilityHint}
        disabled={!onPress}
        onPress={onPress}
        style={({ pressed }) => [styles.listMain, pressed && styles.listPressed]}>
        {leading}
        <View style={styles.listText}>
          <Text style={[type.body, styles.listTitle]}>{title}</Text>
          {supporting ? <Text style={type.hint}>{supporting}</Text> : null}
        </View>
      </Pressable>
      {menu && menu.length > 0 && <MenuButton label={`Más opciones de ${title}`} items={menu} />}
    </View>
  );
}

// The ⋮ button and its menu, opened under the button.
export function MenuButton({ label, items }: { label: string; items: readonly MenuItem[] }) {
  const styles = useStyles();
  const { colors, type } = useTheme();
  const anchor = useRef<HostInstance>(null);
  const { width } = useWindowDimensions();
  const [at, setAt] = useState<{ top: number; right: number } | null>(null);
  const open = () => {
    // Opens at once at the top right; when the button's place is known, right under it.
    setAt({ top: 0, right: 8 });
    anchor.current?.measureInWindow?.((x, y, w, h) => setAt({ top: (y || 0) + (h || 0), right: Math.max(8, width - (x || 0) - (w || 0)) }));
  };
  return (
    <>
      <View ref={anchor} collapsable={false}>
        <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ expanded: !!at }} onPress={open} style={styles.iconButton}>
          <Feather name="more-vertical" size={22} color={colors.onSurfaceVariant} />
        </Pressable>
      </View>
      <Modal visible={!!at} transparent animationType="fade" onRequestClose={() => setAt(null)}>
        <Pressable accessible={false} style={styles.scrim} onPress={() => setAt(null)} />
        <View accessibilityRole="menu" style={[styles.menu, at && { top: at.top, right: at.right }]}>
          {items.map((item) => (
            <Pressable
              key={item.label}
              accessibilityRole="menuitem"
              onPress={() => {
                setAt(null);
                item.onPress();
              }}
              style={({ pressed }) => [styles.menuItem, pressed && styles.listPressed]}>
              <Text style={type.body}>{item.label}</Text>
            </Pressable>
          ))}
        </View>
      </Modal>
    </>
  );
}

// Material 3 tooltip: an «i» button of 48 dp that shows a short help under it, and reads it out.
export function Tooltip({ label, text }: { label: string; text: string }) {
  const styles = useStyles();
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);
  return (
    <View style={styles.tooltipWrap}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ expanded: open }}
        onPress={() => {
          if (!open) AccessibilityInfo.announceForAccessibility(text);
          setOpen(!open);
        }}
        style={styles.iconButton}>
        <Feather name="info" size={20} color={colors.onSurfaceVariant} />
      </Pressable>
      {open && (
        <Pressable accessibilityRole="text" onPress={() => setOpen(false)} style={styles.tooltip}>
          <Text style={styles.tooltipText}>{text}</Text>
        </Pressable>
      )}
    </View>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  iconButton: { width: sizes.touch, height: sizes.touch, borderRadius: radii.pill, alignItems: 'center', justifyContent: 'center' },
  iconButtonPressed: { backgroundColor: colors.surfaceContainer },
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.outlineVariant, borderRadius: radii.card, padding: 16, gap: 4 },
  switchRow: { minHeight: sizes.listItem, flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 8 },
  disabled: { opacity: 0.38 },
  switchText: { flex: 1, gap: 2 },
  switchLabel: { fontFamily: fonts.bodySemi },
  track: { width: 52, height: 32, borderRadius: radii.pill, borderWidth: 2, borderColor: colors.outline, backgroundColor: colors.surfaceContainerHigh, justifyContent: 'center', paddingHorizontal: 6 },
  trackOn: { backgroundColor: colors.primary, borderColor: colors.primary, paddingHorizontal: 2 },
  thumb: { width: 16, height: 16, borderRadius: radii.pill, backgroundColor: colors.outline, alignItems: 'center', justifyContent: 'center' },
  thumbOn: { width: 24, height: 24, alignSelf: 'flex-end', backgroundColor: colors.onPrimary },
  listItem: { minHeight: sizes.listItem, flexDirection: 'row', alignItems: 'center' },
  listMain: { flex: 1, minHeight: sizes.listItem, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, borderRadius: radii.control },
  listPressed: { backgroundColor: colors.surfaceContainer },
  listText: { flex: 1, gap: 2 },
  listTitle: { fontFamily: fonts.bodySemi },
  scrim: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  menu: { position: 'absolute', minWidth: 160, backgroundColor: colors.surfaceContainer, borderRadius: radii.control, paddingVertical: 8, elevation: 3, shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 8, shadowOffset: { width: 0, height: 2 } },
  menuItem: { minHeight: sizes.touch, justifyContent: 'center', paddingHorizontal: 16 },
  tooltipWrap: { alignItems: 'flex-start' },
  tooltip: { maxWidth: 260, backgroundColor: colors.inverseSurface, borderRadius: 8, paddingVertical: 8, paddingHorizontal: 10, marginTop: -4 },
  tooltipText: { fontFamily: fonts.body, fontSize: 12, lineHeight: 16, color: colors.inverseOnSurface },
}));
