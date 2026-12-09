import { Pressable, Text, View } from 'react-native';
import { fonts, makeStyles, useTheme } from '@/shared/ui/theme';
import type { SaveButton, SaveStatus } from './use-log-screen';

// Each state in words, never only with colour (RNF-19). Without the copy in the cloud it never
// mentions uploading (EQ-02).
const STATUS_TEXT: Record<SaveStatus, string> = {
  empty: 'Sin registrar',
  unsaved: 'Sin guardar',
  'phone-only': 'Guardado en el celular',
  'saved-on-phone': 'Guardado en el celular · se sube con conexión',
  uploaded: 'Subido',
  rejected: 'No se pudo subir',
};

// The prototype's ring (`.save .ring`), drawn by quarters with the border so no SVG module is needed.
function Ring({ progress }: { progress: number }) {
  const styles = useStyles();
  const { colors } = useTheme();
  const quarters = Math.round(progress * 4);
  const on = (i: number) => (i < quarters ? colors.onPrimary : 'rgba(255,255,255,0.3)');
  return <View style={[styles.ring, { borderTopColor: on(0), borderRightColor: on(1), borderBottomColor: on(2), borderLeftColor: on(3) }]} />;
}

// The save bar of the prototype (`.savebar`): the state of the save on top (daily-log-sync), then the
// button with its ring and its words.
export function SaveBar({ status, button, progress, onPress }: { status: SaveStatus; button: SaveButton; progress: number; onPress: () => void }) {
  const styles = useStyles();
  const { type } = useTheme();
  return (
    <View style={styles.bar}>
      <Text style={[type.hint, styles.status]}>{STATUS_TEXT[status]}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={button.label}
        accessibilityState={{ disabled: button.disabled }}
        accessibilityValue={button.action === 'save' ? { min: 0, max: 100, now: Math.round(progress * 100) } : undefined}
        disabled={button.disabled}
        onPress={onPress}
        style={({ pressed }) => [styles.save, button.action === 'none' && styles.saveDone, button.disabled && styles.saveOff, pressed && styles.pressed]}
      >
        {button.action === 'save' && <Ring progress={progress} />}
        <Text style={[styles.label, button.action === 'none' && styles.labelDone]}>{button.label}</Text>
      </Pressable>
    </View>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  bar: { paddingTop: 8, paddingBottom: 10, gap: 6 },
  status: { textAlign: 'center' },
  save: { height: 48, borderRadius: 12, backgroundColor: colors.primary, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  saveDone: { backgroundColor: colors.lavender },
  saveOff: { opacity: 0.45 },
  pressed: { transform: [{ scale: 0.98 }] },
  ring: { width: 22, height: 22, borderRadius: 11, borderWidth: 3, transform: [{ rotate: '-45deg' }] },
  label: { fontFamily: fonts.displayBold, fontSize: 16, lineHeight: 20, color: colors.onPrimary },
  labelDone: { color: colors.primary },
}));
